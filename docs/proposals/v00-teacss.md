# TeaCSS v0 Current State

This contract describes the verified repository implementation, pre-1.0.
Published npm packages and the VS Code Marketplace extension are **0.9.4** (`latest`, with `@teacss/engine` 0.9.4,
which defaults to the Rust engine), from `c2537b96` on 2026-10-26. 0.8.3 was skipped.
The repository is prepared for **0.10.0** (npm only, the 10 library packages); publication is a separate step.
The repository has since become pure TypeScript: `@teacss/core` no longer depends on `@teacss/engine`
and has no `engine` option. Rust builds come from the teacss-rs packages. From 0.10.0 this repository publishes
only the 10 library packages (`core`, `config`, `runtime`, `directives`, `rule-helpers`, `autocomplete`, `classes` and
the three presets); the build integrations, `@teacss/cli` and the language packages are private, `@teacss/vscode` is
removed, and teacss-rs publishes the integration names, the `teacss` command and the VS Code extension. Publication is
a separate step.
Migration guidance is in the [0.8 upgrade guide](../guides/upgrading-to-0-8.md).

TeaCSS generates CSS from a CSS entry and source tokens. `cn` and `recipe`
compose class strings at runtime. This document records system boundaries and
behavior; package READMEs and the [TeaCSS skill](../../skills/teacss/SKILL.md)
provide detailed APIs and usage. Future changes belong in [specs](../specs/index.md),
reusable design findings in [knowledge](../knowledge/index.md).

## System boundaries

```text
Build:   CSS entry → configuration → source tokens → generator → CSS
Runtime: original class fragments → cn / recipe → class string
```

Runtime composition does not make dynamic tokens visible to scanning. Supply
complete source tokens, safelist them, or pass them directly to Core.

| Owner | Responsibility |
| --- | --- |
| `@teacss/core` | Parsing, matching, generation, preflights and layers; presets supply vocabulary. |
| `@teacss/config`, `@teacss/runtime` | CSS entry resolution, source graph, transforms, watching and current-result publication. |
| `@teacss/preset-*`, `@teacss/rule-helpers` | Utility vocabulary, defaults and rule-author support. |
| `@teacss/classes` | Fixed Standard + Icons conflict rules and the numbered Official typography group, `cn`, `recipe`, `omitAttributes` and their types. |
| Adapters and `@teacss/directives` | Host build lifecycle and CSS directives. |
| Autocomplete, inspector and language tooling | Completion, diagnostics and editor integration. |
| `@teacss/cli` | The `teacss-cli` command and the programmatic `build`, `checkProject` and `initializeConfig` API. |

Presets and adapters are explicit, and Official does not enable Standard.
Install the scoped adapter, its host and every preset package the CSS entry
names as development dependencies, and `@teacss/classes` as an application
dependency when using runtime class composition. The unscoped `teacss` npm
package belongs to the teacss-rs ecosystem; this repository does not publish it.

## Language contract

```text
(property:value | shortcut)[!](@condition)*
```

| Form | Meaning |
| --- | --- |
| `p:4`, `m:-2` | Declaration with a prefix-specific value. |
| `p:4!@hover@md` | Importance follows the value; conditions follow the complete token. |
| `w:[calc(100%_-_1rem)]` | Arbitrary CSS; brackets protect delimiters and `_` represents a space. |
| `gap:$space`, `gap:$space\|1rem` | CSS variable, optionally with a literal fallback. |
| `$space:1rem` | Custom-property declaration. |
| `card` | A registered shortcut. Standard owns no shortcuts. |

Unsupported values or conditions leave the token unmatched. Values cannot escape
into another declaration: malformed containers, strings, comments and top-level
semicolons are rejected. Arbitrary values remain subject to the property's grammar.

Ordinary rules require a top-level colon both before and after normalization.
Static bare rule names throw during configuration; dynamic bare inputs never reach
a rule handler. Only registered shortcut expansion grants internal prefix access.
Parser `keyword` is a lexical category, not shortcut registration. Explicit
activators include `space-x-reverse:on` and `mask-g-linear:on`.

### Conditions and groups

Conditions compose as ordered AND operations. They cover state (`@hover`),
responsive queries (`@md`), subject selectors (`@.active`), targets (`@>li`),
pseudo-elements and arbitrary selectors/at-rules. Negation works only where CSS
can express it. In a structural selector, write `@[li&]`, not `@[&li]`.

`{p:4;text-color:neutral-950}@hover` expands to atomic tokens; groups may nest
five levels. Expansion works in `cn`, recipes, safelists, shortcuts, `@apply`
and supported source transforms. Generated CSS names the expanded atoms: a
literal group left in DOM class text cannot match them.

`@lang-<tag>` compares the complete root `<html lang>` value, ignoring ASCII
case without trimming. `zh`, `zh-CN` and `zh-Hans` are independent; local `lang`
attributes and color selections do not affect matching. `@!lang-zh` also matches a
missing or empty root language. Changing root `lang` needs no regeneration.

Tags are validated for BCP 47 structure, including script, region, variants,
extensions, private-use and grandfathered forms; registry membership and preferred
aliases are not resolved. Invalid `lang-` forms cannot fall through to breakpoint
matching. Each iframe reads its own HTML root. Translation, direction and initial
SSR language belong to the application.

See [syntax](../../skills/teacss/references/syntax.md) and
[conditions](../../skills/teacss/references/conditions.md) for accepted forms.

## CSS generation

### CSS entry

```css
@presets "standard,icons,official";
@source "./src/**/*.{ts,tsx,html}";
@primary "gray,blue";
@neutral "sage,slate";
@shortcut panel "p:4 rd:2x bg-color:neutral-150";
@teacss;
```

Entry discovery checks `package.json#teacss.entry`, then conventional `index.css`
or `src/index.css` containing a top-level empty `@teacss;`.

| Directive | Contract |
| --- | --- |
| `@presets` | One quoted comma-separated list of short names, packages or local modules; declarations append in order. |
| `@source` | Include/exclude globs relative to the declaring CSS file. Explicit sources replace implicit discovery. |
| `@safelist` | Add tokens independently of scanning; entries accumulate and deduplicate. |
| `@custom` | Configure scalar namespaces; mode blocks change colors only. A statement `@custom office "indigo";` binds a color name to a complete palette. |
| Six `@<role>` list directives | Declare selectable physical palettes; see [DOM context](#dom-context). |
| `@shortcut` | Register a composition; later declarations win. Expansion stops at five levels. A token with more than 10,000 members after expansion matches nothing and warns once (both engines); a member reached through different references counts each time. |
| `@teacss` | Insert generated CSS. |

There is no `teacss.config.*`, `@theme`, singular `@preset` or whole-theme
configuration. `@custom` is not a container for arbitrary variables or structured
records. Ordinary CSS remains available for application declarations.

Unconditional local `@import` files join the configuration graph with cycle and
duplicate protection; paths rebase to each file. Source-scanned CSS contributes
only shortcuts and safelists. Entry/import shortcuts take precedence over scanned
shortcuts. Config and the CLI, PostCSS, Bun and Rsbuild filesystem readers share
bounded source enumeration through one unchanged glob traversal. Ordinary
ancestors use bounded metadata queries when the native directory spelling can be
established. Uncertain identity, metadata failures, symlinks, exact file leaves
and sibling ordering can require one-level native parent-name queries, including
at the filesystem root. Unplanned entries are filtered before crawler processing,
so these queries do not enter unrelated directory trees. Input-preserving
canonical APIs and non-ASCII names can require more parent queries. Exact file
matching has no planning `stat` gate. Native names and sibling order are
preserved. A proven directory symlink on a strict ancestor route may be presented
as a directory when a later declared route link would otherwise trigger the
crawler’s false cycle detection. Positive source boundaries and the innermost
route link retain their symlink type and cycle handling. Followed symlink targets are permitted only on their own traversal
route; excluded links do not widen other branches. Explicit root-wide positives
and followed source symlinks may still reach the filesystem root. Parent files
precede descendant files; independent subtree completion order is unspecified.
Source strings, matching coordinates and integration-specific defaults and
directory-expansion policies are preserved.

CLI, Vite development/build watch, and Bun watch retain declaration watch intent
when matched CSS or an entire source root disappears. Recursive watches stay
inside positive source trees; filtered shallow ancestry watches detect missing
paths and root replacement, including the physical ancestry of source symlinks.
The scanner records physical subtrees that its traversal enters through links,
including empty nested targets. Unresolved links retain only shallow recovery
routes because resolution fails before the crawler checks exclusions and cycles.
They grant no recursive physical watch permission. Complete and failed reads
retain these routes without changing lexical matches or scanning unrelated trees.
Complete source members and failed member-read paths also retain exact watch
targets, so glob-matched CSS file symlinks observe physical changes through
filtered shallow ancestry. Active asynchronous watcher faults retire and report
the failed handle, then prompt one replacement per unchanged plan. A relevant
filesystem event on that plan's route or changed topology permits a new attempt; repeated faults alone
do not keep scheduling replacements. A direct native watch-creation `EACCES`
retains every successfully opened desired watch and reports the original error.
Filtered shallow sentinels permit recovery after source permissions change.
Other unexpected creation failures roll back the staged watches.
Watch planning retains verified higher shallow routes and healthy source plans
when native `stat`, `lstat`, or `readlink` denies access with `EACCES`. It reports
the original causes after committing the usable watches, without scheduling a
planner retry. Unverified directories grant no watch identity or recursion; other
unexpected planning errors still propagate immediately.
PostCSS rechecks declaration membership and contents
on each processor run. Configuration snapshots record the source CSS actually
read, so later observations cannot certify stale declarations. After recovery,
the last-good generator stays active while attempted roots remain observed. A
change since the failed attempt read its sources triggers another load; an
unchanged failed attempt settles without repeatedly loading. Parsed source intent
survives failed enumeration, failed member reads and primitive preset errors,
including the first failed load before a generator is accepted. Runtime publishes
that current attempt without invoking the resolved-configuration callback.
Declaration enumeration retains the first material native callback error and
waits for the traversal to finish before returning failure with its observed
routes. Generic content enumeration retains the crawler's error suppression.
Enumeration `ENOENT`, `ENOTDIR`, and `ELOOP` retain topology absence semantics.
An enumerated member that disappears during reading fails the attempt. A later
complete read can accept its absence. Runtime promotes recovery only after the
live generator commits; PostCSS promotes only its stable reusable generator.
Rejected or superseded candidates retain the previous accepted configuration,
while cleanup after a successful commit retains the new one. The public recovery
loader continues to accept successful resolution immediately. CLI and Vite keep
complete accepted and attempted members out of host config watches independently
of intent deduplication. These watches do
not expand CLI entry extraction or Vite's loaded-module extraction.
A bounded declaration check every 500 ms also recovers changes omitted by native
callbacks; unchanged declarations do not reload configuration or rebuild.

Extraction is file-aware for JavaScript, TypeScript, JSX, TSX and MDX;
HTML quoted and unquoted class attributes are supported.

### Generator and lifecycle

`createGenerator()` resolves presets, awaits their `configResolved` hooks and the
user hook, validates the result, then builds rule indexes. Theme records deep-merge;
`$reset` replaces a branch. Failed preparation or reload retains the last valid state.
`TeacssGenerator` is a type-only export; creation always awaits the factory.

```text
token → parse → conditions → normalize → match → generate
layers: imports → properties → preflights → shortcuts → primitives → utilities
```

Concurrent generation remains deterministic. Matched tokens retain input order;
CSS orders by layer, at-rule parent, rule and configured order. This is independent
of class-string order. Width media queries follow other at-rule parents. Native
CSS layer output is optional.

`@teacss/directives` supplies `@apply`, `@screen`, `theme()` and `icon()`.
Applied styles carry their on-demand variable dependencies. In CSS Modules,
component selectors stay local while preflights and context scope selectors stay global.

Configuration and generation use snapshots. Changed sources or configuration
invalidate obsolete work; only current results publish CSS and diagnostics.
Adapters with external extraction can use synchronous `isInputCurrent` and
refresh inputs before retrying. `unmatched` defaults to silent; `warn` / `error`
report near misses for known prefixes, leaving unrelated names alone.

See [Core](../../packages-engine/core/README.md) and
[integration authors](../../skills/teacss/references/integration-authors.md).

## Presets

### Standard

Standard owns atomic utilities, scales, conditions, preflight, completion data
and the private merge policy. Accepted prefixes/values are documented in the
[property index](../../skills/teacss/references/properties/index.md).

- Preflight provides a low-specificity element reset and theme variables while
  preserving native controls, focus and disclosure. `[hidden]` overrides ordinary
  display styles; `until-found` restores native tag display for browser discovery.
- `preflight: "on-demand"` is the default since 0.6.8: it keeps the reset and emits
  consumed variable dependencies, including every declared role candidate mapping
  of a used step. `true` emits the full theme and `@custom` table. `false` disables
  both; the application then supplies variables and hiding rules.
- Since 0.7.0 box alignment has exactly one prefix per property, `ju / al / pl` +
  `c / i / s`: `juc jui jus`, `alc ali als`, `plc pli pls`. Each emits its full
  CSS property (`ali:center` → `align-items:center`); the full-name prefixes do
  not match. `box-shadow:none` is the native reset.
- Since 0.7.1 `lime` is the Yiplex brand lime in the standard step layout:
  `800` is `#BAC836` (`#C6D43B` dark), a bright fill that takes dark text.
- Since 0.7.2 every palette has a `000` step, Radix's contrast color for text on
  `800`/`850`: white, the light `950` for sky/mint/lime/yellow/amber in both modes,
  and ink's mode-flipping `100`. A family without `000` resolves to white; role
  variables carry the same fallback. `--spacing` defaults to `0.25rem` and
  `--scaling` no longer exists. Standard `sans`/`mono` add simplified Chinese
  fallbacks after Geist.
- Global spacing, radius, typography and shadow scales stay independent of palette
  selection. A scale's `DEFAULT` key uses its unsuffixed variable. Radius utilities
  use `rd:*`. Steps 7x/8x/9x are 1.5/2/3rem; steps 1x–6x are unchanged.
- Standard bundles variable Geist Sans and Geist Mono Latin and Latin Extended
  subsets with unicode ranges and swap display. Stack use emits its faces;
  the default reset uses both stacks. Variable overrides retain the declarations.
  Local fallback faces have measured metric overrides.
- Shorthands precede their component overrides in generated CSS. Named shadows
  share global geometry while color components resolve on the styled element;
  explicit whole-property values replace the composed surface.
- Conditional `space-*` and reverse shortcuts target their container and retain
  zero specificity; conditional distances follow defaults in the cascade.
- Named `spin` defaults to `1s linear infinite`; `spinner` fades a loader leaf
  from opacity 1 to .25 with `800ms linear infinite`. Applications compose the
  leaves and opt into reduced-motion conditions.
- Easing validation accepts single-stop `linear()` values under the editor's
  draft grammar and emits them unchanged. Acceptance does not establish browser
  support. Use `linear(0,0)` for interoperable constant zero output; `linear`
  means 0→1 progress. See the [specification and browser evidence](../knowledge/linear-easing-single-stop.md).
- `steps()` and `cubic-bezier()` validate literal counts, numeric types and x
  ranges; correctly typed calculations retain CSS rounding/clamping semantics.
  Escaped function identifiers, argument-boundary comments, variable step
  positions and complete variable argument lists are accepted. Standard makes
  calculated Bézier x ranges explicit with `clamp(0,<math>,1)` before optimization
  in animation/transition timing, shorthand and keyframe declarations. This
  preserves CSS semantics when Lightning CSS folds calculations; literal x,
  unrestricted y and custom-property values retain their authored ranges.
  See [validation and browser limits](../knowledge/steps-and-cubic-bezier-easing.md).

See the [Standard reference](../../packages-presets/preset-standard/README.md)
for property composition, reset and scale details.

### Official and Icons

Official supplies structural shortcuts and article rules, with **no theme tokens or
semantic color aliases**. Components use Standard role steps directly. Applications
own content, physical palette choices, color overrides, accessibility, state
and JavaScript behavior. Owned parts
read their direct component; modifiers use descriptive `--` names and logical
directions. Install the complete preset to retain article rules.

Official filter uses `data-filter-mode`; `data-css-appearance` is reserved for Standard.
Skeleton radius is independent of sibling position. Avatar image/fallback and
Progress track/fill inherit their root radius; Avatar groups skip `[hidden]`
children when overlapping, and Breadcrumb suppresses the final visible item's
separator. Rotated `chevron-*` marks and Breadcrumb separators are shifted in their
own frame so the painted mark is centred, scaled with `--spacing` and mirrored in
RTL. Sibling checkbox marks read `data-css-peer` on their native input.
The [Official reference](../../packages-presets/preset-official/README.md) defines
each component's required markup, modifiers and interaction limits.

Astro and React reuse CSS through Official shortcuts and Standard utilities;
each framework owns its recipes, variants, DOM, colors and controllers. TeaCSS
provides no cross-framework recipe. The opt-in `look-ring-shadow@focus-visible` / `look-ring-shadow-flat@focus-visible`
modes use only own-element `:focus-visible`, preserve elevation and restore a
system `Highlight` outline in forced colors. Their 2px rings and 1px/0px gaps are
fixed geometry; spaced mode's white fallback requires an explicit matching gap
color on nonwhite surfaces. `look-ring-shadow@focus-within` applies the 1px-gap ring on
`:focus-within`, including pointer focus. Existing native focus defaults remain unchanged.
Popover placement modifiers resolve `self-` position-area keywords against the
popover's own direction and keep margin only on the placement axis, so start/end
placements align flush with the anchor; their margins use `.popover-content`
specificity. `sheet--top/right/bottom/left` are physical viewport edges that never
mirror; the logical sheet sides follow writing direction. All eight edge
modifiers set zero radius at viewport boundaries; the base sheet retains its
dialog radius.
`overlay-content` supplies only flex column, gap 4 and padding 4 from `--spacing`.
Use it on inner content with one padding owner; existing Popover/Dropdown
visibility, positioning and runtime contracts remain independent.

Official has 54 typography roles: `label-Nx`, `prose-Nx`, `heading-Nx`, each
with a `-mono` variant for N = 1…9. Labels and prose use weight 400 with strong
600; headings use 600 with strong 700. Mono sizes match Sans. Roles have no
implicit breakpoints; controls retain their small-screen 16px text. `article`,
`article-hans` and `article-hant` style long-form descendants.

Six `material-*` classes cover surface, sunken, tooltip, menu, dialog and
fullscreen treatments. They use role steps, a 1px border, and distinct radius
and elevation. They set no text color or hover state. Components compose the
matching material. Official never chooses a physical palette.

Buttons compose one of `btn--primary`, `btn--outline`, `btn--neutral`,
`btn--minimal`, `btn--general`, `btn--success`, `btn--warning` or `btn--failure`.
`btn--large` sets a 48px minimum height and an 18px marketing label. Text contrast is at least 4.5:1 in both modes
with every built-in primary choice and default neutral and state palettes. Hover changes over 100ms; pressed feedback applies
immediately without scaling. Loading buttons wrap content in a plain span
and set busy semantics immediately. Applications prevent duplicate activation
and mount `btn-spinner` after about 500ms if still pending. Busy without a
spinner keeps the label visible; a direct spinner child triggers label opacity
and preserves width. Applications own completion/error feedback and cleanup.
State variants use role-950 on active independently of hover. Default icon
crossfades use opacity only for 150ms; sheets use 150ms and 4px entry offsets.
`stat-value` uses 24px Sans with tabular figures. Application roles stay within
label/prose 1x–3x and heading 3x–6x; docs permit prose 2x–4x and heading 3x–7x.
Marketing permits all steps and monospace display headings. `site-cross` is a decorative
9px cross that inherits its parent grid's border color.

See the [Official reference](../../packages-presets/preset-official/README.md).

Official includes twelve opt-in `bg-pattern-*` shortcuts, published in 0.6.7.
They set transparent background images and, where needed, fixed pixel sizes;
applications own the surface, layout, content and interaction. Optional final
paint inputs are `--bg-pattern-primary-color` and `--bg-pattern-neutral-color`.
Primary falls back to `currentColor`; neutral falls back to primary, then
`currentColor`. Grid strokes start at the tile center to leave the initial edges clear.
See the [catalogue](../../packages-presets/preset-official/README.md#background-patterns)
for the twelve complete names and exact geometry.

Icons provides `icon:<collection>-<name>[?mask|?bg|?auto]` with no runtime script.
Bundled `logo` (Boxicons Brands), `lucide`, `carbon`, `flagpack` and `crypto` load on demand;
other collections require programmatic configuration. Kebab-case and corresponding
camelCase icon names resolve. See [Icons](../../packages-presets/preset-icons/README.md).

## DOM context

### Surface style

`data-css-surface` on `<html>` selects `hairline` or `layered`. Missing, empty
and unknown values use hairline; descendant attributes have no effect.
`@surface-hairline` and `@surface-layered` are independent of appearance.
Hairline pages use neutral-100 and bordered panels; layered pages use
neutral-150 with neutral-100 panels. Applications set the page background.

### Seven color roles

**Primary creates emphasis. Neutral builds the interface. Semantic colors communicate state.**

| Role | Default palette | Purpose |
| --- | --- | --- |
| `primary` | ink | Emphasis and key actions. |
| `neutral` | gray | Interface surfaces, borders and ordinary text. |
| `focused` | resolved neutral | Interaction focus. |
| `success` | jade | Successful state. |
| `warning` | amber | Attention. |
| `failure` | red | Error state. |
| `general` | blue | Informational state. |

Components use `<role>-<step>` directly. Physical palettes belong in central
configuration; new background/hover/foreground aliases and component color tokens
are not part of the component guidance. Existing application variables remain
supported by the engine.

Neutral builds structure with every step: 100/150 page and subtle surfaces,
200/300/400 element, hover and pressed backgrounds, 500/600/700 borders, 800/850
tertiary text and icons, 900/950 text. Signal roles appear only in fixed forms:

| Role | Form | Steps |
| --- | --- | --- |
| primary | Brand face for graphics | `800` + `000` text, `850` hovered |
| primary | Main action | `btn--primary`, using `900` + `neutral-100` text and `950` feedback |
| primary | Value: link, icon, indicator, checked fill, progress | `900`, marks `neutral-100` |
| primary | Selection: row, chip, current page | `200`, `300` hovered, text `950` |
| focused | Focus ring | `900` |
| state | Value: text, icon, validation border | `900` |
| state | Soft badge, callout | `200` + `950` |
| state | Strong face: destructive button, badge | `900` + `neutral-100`, `950` hovered |

Hover is neutral; only selection is primary. `900` + `neutral-100` reaches 4.5:1
for every family in both modes; `800` + `000` reaches Radix's 3:1. Light
`yellow orange amber blue cyan` 900, dark `jade blue` 850 and `orange` 800 were
darkened in 0.7.2 to meet these pairs.

`ink` is a built-in 12-step physical palette with complete light/dark tables:
gray surfaces, near-black light-mode and near-white dark-mode 800/850 emphasis,
and 900/950 text. Components consume it through the existing `primary` role.
`gray` and `sage` remain valid physical palettes.

Keep steps unchanged across modes: one step serves both appearances, and a pair
that misses contrast changes the palette, not the class. Charts write dictionary
names; physical families appear in the application's entry dictionary. Decorative borders do not guarantee control
contrast; focus indicators use `focused-900` with explicit outline style/width.
Binding focused does not focus an element. State color accompanies
text or another non-color cue.

### Color dictionaries and shared data

`@custom <name> "<family>";` in an entry or its imports expands at its source
position to 13 `--color-<name>-<step>` references. `000` has a white fallback.
A target needs all 12 effective steps, cannot be another alias and cannot be a
role except focused following primary/neutral. Non-role names use lowercase
kebab-case without a numeric final segment and cannot duplicate built-ins, an
alias or a complete custom palette formed before the statement. Partial earlier
steps and later per-step overrides are allowed. Mode values always overlay base;
later declarations within a mode win. Role bindings may repeat; the last wins.
`@source` CSS never registers aliases. Config and temporary editor documents use
`resolveCustomTheme`; `EntryConfigError` retains original file/name/target ranges.
Completion and semantic tokens consume the same registered theme.

Application guidance distinguishes states needing action or judgement (four
state roles plus text), nominal categories (fixed dictionary order), and measures
(one sequential meaning or a site-defined direction pair around neutral-150).
Utilities, alpha and conditions consume meaning names across workbench, analysis
and report; data, units, number formats and ordering remain shared. No library
chart-variable group is added.

Reports follow global mode and fonts: one neutral-100 surface, max-w:5c, p:6 and
gap:6; section dividers use neutral-500. They contain no primary, controls,
compact, local mode overrides, surface presets or shadows. Long text uses
article-hans; tables remain outside prose with numeric alignment and tabular nums.
KPI uses heading-6x; chart series carry names and values directly. The shared
Storybook density/report sample follows these [usage rules](../specs/data-semantics-across-surfaces.md).

### Global palette selection and scheme

`@primary "red,blue";` enables the corresponding html primary selections; the
same CSS list syntax applies to primary, neutral and the four state roles. Lists are the only candidate
registration interface. Repeated lists union and sort; candidates come from
Standard's original built-in physical palette catalog, excluding role names.
Absent role selections use ink/gray defaults without lists. Explicit html
selection still needs registration, including `@primary "ink";`; lists never
change defaults.
Overwriting built-in values preserves their identity. Custom palette names remain
available to ordinary utilities but cannot be candidates. Effective candidates
need all 12 steps and cannot reference roles directly or transitively, including
`preflightBase`, mode values and `var()` fallbacks. Programmatic consumers resolve
the CSS entry with `resolveEntryConfig()`; no public Theme candidate array exists.

```html
<html data-css-primary="blue" data-css-neutral="slate" data-css-appearance="dark">
  <body><p class="text-color:primary-900">Global blue / slate / dark</p></body>
</html>
```

Only html selects the six configurable roles and color scheme. Descendant
role/scheme attributes and mode aliases have no effect. Missing, empty, unknown
or undeclared role values use configured defaults. Focused follows final global
neutral unless the site binds it with `@custom focused "<family>";` to a fixed
palette, primary or neutral. `@focused` lists are rejected; `data-css-focused`
has no effect. The seven role variables and defaults remain unchanged.
Runtime root selection changes require no regeneration.

Canonical `data-css-appearance` on html takes priority over configured `modeSelectors`
aliases, including when invalid. When canonical is absent, matching html aliases
select the mode. An invalid present canonical value, conflicting aliases, or no
canonical/alias selection use the base table and activate neither `@dark` nor `@light`.
`defaultMode` names that base table; its same-name mode patch is not applied.
Other known modes overlay their color differences. OS conditions are independent.
Root dark/light conditions cover all final targets and pseudo-elements with the
existing fixed additional specificity of `0,1,0`; descendant markers do not change
this result. No mode aliases are installed by default.

Preflight uses zero-specificity ordinary html selectors: the base variable table
once, mode differences, then explicit role mappings. Each `(role,candidate)`
mapping is emitted once, independently of mode count. `preflightRoot` explicitly
repeats the configured values at additional targets, always using html selections.
No color scopes, local lookups, role state slots or context invalidation helpers
are emitted. Existing shadow templates still resolve colors at their consumers.
On-demand output follows consumed dependencies through every candidate and valid
mode; disabling preflight leaves root mode conditions usable and variables absent.

### Default spacing chain

`--spacing` defaults to `0.25rem` and is the only distance knob. Named steps `1x…9x`
reference that base using multipliers `1,2,3,4,6,8,10,12,16`; `1x` directly uses
`var(--spacing)`. Numeric rules keep their existing base-unit expressions.
`$spacing:0.125rem@sm` on html halves default distances at the configured breakpoint;
browser zoom and the root font size scale every rem value. `--scaling` was removed
in 0.7.2. There is no density attribute or solver: density uses explicit classes.

A root `--spacing` override updates default named steps. Explicit named overrides are final values. Fixed lengths, custom
values without a base reference and other scales do not automatically scale.
CSS resolves custom-property references where declared; changing only a descendant
multiplier does not recompute inherited root spacing. Existing declaration points
and CSS overrides retain their normal semantics.

Text size and line height remain independent of spacing. Official buttons and fields
use minimum sizes and padding so their content can grow when spacing shrinks;
fixed geometry and explicit application size overrides retain their own constraints.

Since 0.7.2 Official controls are 36px below `sm` and 32px from `sm`; `btn--compact`,
`input--compact`, `input-shell--compact`, `select--compact`, `tab--compact` and
`pagination-link--compact` make 24px controls with 14/20 text. `table` rows are
32px (14/20 text, 6px/12px cell padding, 12px header). Official radii follow three
classes: controls, tabs, dock items and join corners `rd:2x`, small parts `rd:1x`, surfaces
`rd:4x`; `tab-list` is `rd:3x`. `--T-radius-factor` scales every radius.
Storybook code footers keep their joined top edge square and clip their exposed
bottom corners to the containing panel radius minus its border width. Inset
previews and standalone guide code blocks own an 8px surface radius. Rounded
code tabs use fill and weight for selection, with a border cue in forced colors.

### Group and peer

`data-css-group` marks an ancestor; `data-css-peer` marks a preceding sibling.
Presence matches anonymous conditions, and whitespace-separated names also match
named conditions such as `@group-hover/card` or `@peer-checked/field`.
HTML accepts bare `data-css-group` / `data-css-peer`; JSX uses empty strings.
These relation markers do not select colors or the global scheme.

## Runtime classes

### `cn`

Import `cn`, `recipe`, `omitAttributes`, and their types directly from
`@teacss/classes`. No other package re-exports them. The runtime has fixed
Standard + Icons semantics and one keyword group for Official's 54 numbered
typography names; no external merger, conflict tables or injected recipe merger
are supported. It composes strings without generating CSS or validating values.

```ts
cn("p-x:2", "p:4");                    // "p:4"
cn("p:4", "p-x:2");                    // "p:4 p-x:2"
cn("p:2", "p-x:4!");                   // "p:2 p-x:4!"
cn("p:4", "p:invalid");                 // "p:invalid"
cn("icon:bad icon:other icon:bad");     // "icon:bad"
cn("p:1@lang-zh-CN", "p:2@lang-zh-cn"); // "p:2@lang-zh-cn"
cn("label-3x", "heading-5x");           // "heading-5x"
cn("label-3x!", "heading-5x");          // "label-3x!"
```

- Only identical ordered conditions compete; language-tag payloads alone ignore
  ASCII case. Other case, condition order and repeated conditions stay significant.
- A later token at equal importance removes a fully covered earlier token;
  important effects defeat covered ordinary effects. Partial coverage keeps both,
  subject to fixed composition rules. Several narrow tokens do not jointly remove
  a broad token. Physical/logical axes remain distinct without element context.
- `plc`, `pli` and `pls` cover their `alc`/`juc`, `ali`/`jui` and `als`/`jus`
  pairs; a later single-axis token after a place token is kept.
- `animation-composition:` is independent of `animation:` and survives either
  argument order, including important animation declarations.
- The exact bare names `label-Nx`, `prose-Nx` and `heading-Nx` (N = 1…9), including `-mono`, share one fixed keyword
  group in `cn` and recipes, independently of enabled presets. Identical ordered
  conditions compete across all three families: important wins over ordinary in
  either order, otherwise the last token wins. Atomic `font-size:`,
  `letter-spacing:` and `line-height:` remain independent and are retained in
  either order, even when all three accompany a numbered token.
- Unknown declarations and all `icon:value` declarations merge by prefix. Other
  bare names have separate keyword identities, including semantic typography
  names and unregistered steps. Shortcut internals and custom cross-prefix
  relationships are opaque to the runtime. Invalid winners are not repaired.
- Surviving expanded tokens keep their authored spelling and occurrence order.
  Tokens are never split into residual utilities.

Inputs include strings, nested arrays, truthy own dictionary keys, tagged
templates, numbers and bigints. Ordinary zero values are ignored; template
interpolation preserves them. Getters run on every applicable call, and user
exceptions propagate. Caches are bounded private details, not configuration.

Standard's private policy compiles into numeric descriptors and directional
deletion tables. Filter, backdrop-filter, scrollbar-color and shadow also need
sequence finalizers. Keep original fragments until one final merge: intermediate
survivor strings lose information, so nested merges need not equal a flat call.

### `recipe`

| Field / operation | Contract |
| --- | --- |
| `defaults` | Base styles: string for one element, non-empty object for named slots. `root` is ordinary. |
| `variants` | Additional styles when a choice is selected; multi-slot values target slot maps. |
| `defaultVariants` | Initial choices used when a selection is omitted; `null` disables a selection. |
| `compoundVariants` | Matching conditions plus `className`; multi-slot compounds use a map, or a string with unique non-empty `classKeys`. |
| Caller `className` | Single-element call override; for multi-slot recipes, pass it to the returned slot resolver. |
| `extend` | Inherits original fragments and choices from one recipe of the same loaded Classes module; cannot change single-/multi-slot mode. |

Each resolved slot merges its fragments once. Safe static fragments may be
preparsed, never premerged. Slot-local selections do not mutate siblings.
Responsive styles use suffix conditions. Frozen `.config` exposes introspection;
`VariantProps` extracts choices and `ClassProp` adds caller classes.

Recipe libraries peer-depend on and externalize `@teacss/classes`. Libraries
sharing that module share extension identity; separate physical Classes copies do not.
`omitAttributes` removes owned HTML attributes case-insensitively without mutating
input. See the [Classes reference](../../packages-engine/classes/README.md).

## Integrations and tooling

| Adapter | `:css:` source rewriting | Lifecycle |
| --- | --- | --- |
| Vite / Astro | Supported for loaded source modules. | Host build/watch. |
| Rsbuild | Unsupported. | Host build/watch; `contents` replaces scanning. |
| PostCSS | Unsupported. | Runner triggers rebuilds. |
| Bun Build | Unsupported. | Single build; use `watchTeacssBuild()` for watching. |
| CLI | Scanned source; persists only with `--rewrite`. | Own watch session. |

`:css:` emits registered `css-*` classes. Static JS/TS strings decode host escapes
once; markup attributes and `String.raw` preserve CSS escapes. Dynamic templates
stay unchanged. CLI `--check` reports resolved setup
without generating CSS; `--preset standard` can select vocabulary without an entry.
See [integrations](../../skills/teacss/references/integrations.md) for setup.

Vite/Astro and Rsbuild preserve calculated Bézier x ranges in authored timing
and shorthand declarations before owned Lightning CSS optimization paths.
Native Vite entries and imports capture the exact CSS returned by the host's
resolver, including compiled Sass and Less, and use original source locations to
repair proven calculated values before minification. Native CSS Modules, assets,
import conditions, source maps and preprocessor hooks are retained. Invalid literal
coordinates and unrestricted y values are unchanged. See the
[easing audit](../knowledge/steps-and-cubic-bezier-easing.md#authored-css-exposure).

Editor tooling uses the nearest active entry and source graph for completion,
hover, references, diagnostics and color previews. DOM context values are not
utility candidates; role attributes have their own configured-palette completion.
VS Code requires workspace trust because configuration can execute local code.

## Quality gate

`bun run verify` checks dependencies, lint, types, package builds, recipe types,
release preparation, packaging, examples and tests, including generated-content
checks. It does not establish rendered or interactive browser behavior.

Run `bun run docs:build` for Storybook output and use the
[maintaining guide](../guides/maintaining.md#verification) for focused browser checks
and release procedures.

Standard Storybook pages lead with a property learning goal, a finite Args-driven
activity and synchronized usage/generated CSS, followed by preserved examples,
vocabulary overview and a collapsed, lazy token reference. The existing navigation
leaf and URL remain stable. Native Controls/Code, reset and share operate within
the page; root order and sidebar preferences stay native.
Examples share a responsive explanation/sample layout. References retain the
complete generated vocabulary, label value groups with counts, and offer search
for large groups. Filtering keeps token tooltip IDs and selected details stable. Explicit mappings
can apply a reference token to the activity. Icons load actual generated CSS for
the selected icon from bounded local assets, with loading/error/retry feedback.
