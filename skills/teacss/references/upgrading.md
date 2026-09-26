# Upgrade 0.5.2 to 0.6.0

## 1. Verify the target before changing code

Do not equate `master`, a source `version: "0.6.0"`, and an npm 0.6.0 artifact.
The source history contains different contracts under that version. In particular,
the fixed Classes engine is documented as a **post-0.6.0 breaking change requiring
a new shared minor release**. Publication and the final release version must be
verified, not inferred from this Skill.

Record the installed and target package versions, lockfile resolution/integrity,
registry or source commit, package exports, and entry parser behavior. These are
observed source capabilities, not two interchangeable releases:

| Surface | Earlier 0.6.0 source | Current source contract |
| --- | --- | --- |
| Runtime helpers | `cn`, `recipe`, types from `teacss` | From `@teacss/classes`; no runtime re-export from `teacss` |
| Recipe base field | Top-level `className` | Top-level `defaults` |
| Custom mergers | `createMerger`, `createReciper`, preset `/merge` exports | Fixed engine; those extension APIs are removed |
| CSS preset directive | `@preset` | `@presets` with quoted comma-separated items |
| Named themes | `@custom theme`, `theme.themes`, `data-css-theme` | Removed; seven independently selected role palettes |
| CLI ownership | Separate `@teacss/cli` | `teacss` also owns the binary and `teacss/cli`; `@teacss/cli` remains supported |

Inspect each capability; intermediate source commits need not match an entire
column. **For an exact 0.6.0 package that retains the earlier APIs, do not move
runtime imports, rename recipe fields, replace `@preset`, or remove named themes
just because the current references do so.** Apply the shared utility/context
migration below and the target's own documented behavior. If the artifact cannot
be inspected, report that blocker rather than guessing a migration profile.

The other Skill references describe the current source. Use their newer features
only after confirming the corresponding target capability.

## 2. Inventory and align packages

Read the manifest, lockfile, CSS entries/imports, adapters, custom presets,
recipes, library peers, theme controllers, SSR markup and browser targets. Save a
working baseline: build output, representative screenshots, mode/theme choices
and recipe override results. Preserve unrelated local changes.

Keep the existing package manager, lockfile, framework and host-tool versions.
The reviewed TeaCSS packages require Node.js 22.12.0 or later; inspect each target's
engines and peer dependencies rather than upgrading Vite/React/etc. speculatively.

For example, query the actual configured registry before an npm/Vite migration:

```sh
npm view teacss@0.6.0 version engines gitHead --json
npm view @teacss/vite@0.6.0 version engines peerDependencies --json
npm ls teacss @teacss/classes @teacss/vite
```

Repeat the query for **every installed TeaCSS package**, including explicit
presets, CLI and library peers. Missing versions or mixed artifacts block the
upgrade. Registry metadata alone does not establish the runtime API; inspect the
target exports/types and, where needed, its built implementation in an isolated
installation. Do not delete the lockfile, use `@latest`, or install every adapter.

Once an exact 0.6.0 target is verified, an application still importing runtime
helpers from `teacss` can use:

```sh
npm install --save-exact teacss@0.6.0
npm install --save-dev --save-exact @teacss/vite@0.6.0
```

Use equivalent commands for the existing package manager and installed adapter.
Keep runtime packages in application dependencies. For a **verified fixed-engine
target**, `@teacss/classes` is the application dependency; `teacss` and adapters are
development dependencies. Use that target's finalized version or matching built
artifacts, not an assumed fixed-engine `@teacss/classes@0.6.0`. A library that
exports extendable recipes must peer-depend on and externalize its actual runtime
owner. Do not mix historical `teacss` recipes with current Classes recipes.

## 3. Migrate retired utility tokens

| 0.5.2 token | Replacement |
| --- | --- |
| `divide-x` | `divide-x-width:1` |
| `divide-y` | `divide-y-width:1` |
| `space-x-reverse` | `space-x-reverse:on` |
| `space-y-reverse` | `space-y-reverse:on` |
| `space-a-reverse` | `space-a-reverse:on` |
| `space-c-reverse` | `space-c-reverse:on` |
| `mask-g-linear` | `mask-g-linear:on` |
| `mask-g-radial` | `mask-g-radial:on` |
| `mask-g-conic` | `mask-g-conic:on` |

Preserve importance and condition order:
`space-x-reverse!@hover@md` becomes `space-x-reverse:on!@hover@md`.
Activation accepts exactly `on`, not `true`, `off`, a variable or an arbitrary
value. `mask-g:linear` is a different, still-supported single-source utility.

Review conflicting widths manually: `divide-x divide-x-width:2` previously
produced 1px; the translated pair produces 2px under canonical width ordering.
Keep only the intended width. Reverse-spacing activators still need a spacing
utility; they do not create a gap alone.

Inspect markup, recipes, shortcuts, `@apply`, `@safelist`, compile-class inputs,
CSS Modules, shared packages, examples and dynamically constructed tokens.
Bare names are only TeaCSS-generated when registered as shortcuts; Standard
supplies none. Do not rewrite unrelated native CSS classes or valid Official
shortcuts. Retired tokens can survive `cn` and emit no CSS without a build error.

## 4. Migrate DOM context and controllers together

| Old TeaCSS marker | New marker | JavaScript |
| --- | --- | --- |
| `.dark` / `.light` or TeaCSS-owned `data-mode` | `data-css-mode="dark"` / `"light"` | `dataset.cssMode` |
| `.group` / `.group/card` or TeaCSS-owned `data-group` | `data-css-group=""` / `"card"` | `dataset.cssGroup` |
| `.peer` / `.peer/field` or TeaCSS-owned `data-peer` | `data-css-peer=""` / `"field"` | `dataset.cssPeer` |
| Official Filter's `data-mode` | `data-filter-mode="single"` / `"multiple"` | `dataset.filterMode` |

```html
<!-- Before -->
<article class="group/card">
  <a class="opacity:50@group-hover/card">Open</a>
</article>
<!-- After: condition suffix stays the same -->
<article data-css-group="card">
  <a class="opacity:50@group-hover/card">Open</a>
</article>
```

Named markers also match anonymous conditions. Use whitespace-separated names
for multiple groups/peers. In JSX use `data-css-group=""`, not boolean `true`;
`true` is the literal name `true`, and `undefined` removes the marker. A peer
must precede its target sibling.

Update SSR, hydration, attribute selectors, `classList`, `dataset`, attribute
reads/writes/removals, persisted-state restoration and third-party controller
configuration in the same change. Do not rename third-party `data-mode` or
`data-theme` attributes that are not TeaCSS context. Preserve accessibility
attributes and unrelated classes.

For example, replace a TeaCSS dark-class toggle with an explicit
`document.documentElement.dataset.cssMode = mode`, where `mode` is the selected
`"dark"` or `"light"` value. Apply the initial value in SSR too. Removing the mode
is not equivalent to explicit light: neither `@dark` nor `@light` matches when
no explicit mode resolves. `@os-dark` remains independent.

## 5. Choose the target's configuration and theme model

### Earlier named-theme target

Keep singular `@preset` and supported `@custom theme` definitions. Move a plain
`.theme-ocean` marker to `data-css-theme="ocean"`; update its controller to
`dataset.cssTheme`. Do not replace a complete theme with one color role.

A theme or mode marker starts a boundary for both settings. Each omitted setting
comes from root HTML, not an intermediate region. Declare both attributes when
a nested region must retain both local settings. Empty/unknown values create
neutral boundaries; removing the final marker rejoins the enclosing region.

### Current role-palette target only

Replace CSS `@preset` declarations with `@presets`, preserving order:

```css
@presets "standard,official";
@source "./src/**/*.{ts,tsx,html}";
@primary "blue,gray";
@neutral "slate,sage";
@focused "gray";
@custom { --radius-control: 0.5rem; }
@teacss;
```

This example assumes a project-root entry. Keep the project's actual source
extensions and entry-relative globs. Lists must be quoted, top-level and
semicolon-terminated; empty items and trailing/escaped commas fail. CLI
`--preset` and programmatic `presets` are not CSS directives and are not renamed.
There is no `teacss.config.*` or `@theme`.

Enable palette choices in CSS, then select them in markup/state:

```html
<html data-css-primary="blue" data-css-neutral="slate"
      data-css-focused="gray" data-css-mode="light">
```

`@primary "blue"` alone does **not** change the default. Defaults are primary →
gray, neutral → sage, focused → resolved neutral, success → jade, warning → amber,
failure → red and general → blue. Declare and select a focused palette to keep
it independent of neutral. Palette examples are choices, not a claim of visual
parity with the old application.

`data-css-theme`, `theme.themes` and `@custom theme` are removed. Translate each
old theme explicitly: color choices into role selections, global scales into
`@custom`, color modes into `@custom dark`, and non-color local variants into
recipes/application CSS. Do not recreate retired semantic aliases in components.

| Former alias use | Current role-step starting point |
| --- | --- |
| `bg-color:$color-background` / card / popover surfaces | `bg-color:neutral-100` |
| `text-color:$color-foreground` | `text-color:neutral-950` |
| `border-color:$color-border` | `border-color:neutral-500` |
| `bg-color:$color-primary-background` | `bg-color:primary-150` |
| primary background hover / active | `primary-300` / `primary-400` |
| primary solid / solid-hover / solid-foreground | `primary-900` / `primary-950` / `primary-100` |
| ring / invalid | `focused-900` / `failure-900` |
| backdrop | `neutral-950/32` |

These map former role-step intentions, **not guaranteed rendered colors**.
Existing overrides and changed primary/neutral/focused defaults can change the
result; backdrop also changes from a fixed tint. Inventory old values, select
palettes deliberately, and compare computed colors/contrast before redesigning.
Rewrite matching `var(--color-...)` uses in CSS as well as utility strings.

Any role or mode marker starts a region for all seven roles plus mode. Resolve
each from its own attribute, then root HTML, then its configured default; skip
intermediate regions. Empty/invalid/undeclared selections block root fallback
and select the default. Removing the final marker rejoins the enclosing region.
Test nested boundaries, not only the root switch. See [Setup](setup.md) for the
complete current region and custom-palette rules.

## 6. Choose the target's runtime API

For an earlier 0.6.0 runtime, retain this shape:

```ts
import { recipe } from "teacss";
const badge = recipe({ className: "d:inline-flex p:2" });
badge({ className: "p:4" });
```

For a verified fixed-engine target, migrate the import and **definition base
field only**, including shared definition objects and extending children:

```ts
import { cn, recipe, type ClassProp, type VariantProps } from "@teacss/classes";

const badge = recipe({
  defaults: "d:inline-flex p:2",
  variants: { compact: { true: "p:1" } },
  compoundVariants: [{ compact: true, className: "font-weight:7x" }],
});
badge({ compact: true, className: "p:4" });

const panel = recipe({ defaults: { frame: "p:2", icon: "w:4x" } });
panel().frame({ className: "p:4" });

type BadgeProps = VariantProps<typeof badge> & ClassProp;
cn("p:2", "p:4"); // "p:4"
```

Never globally replace `className`. JSX attributes, component props, compound
outputs and caller/slot-resolver overrides retain it. Children may omit
`defaults` to inherit; explicit defaults must preserve single/multi-element mode.
The multi-element top-level call selects variants; overrides belong to resolvers.

Remove `createMerger`, `createReciper({ merge })`, preset `/merge` imports,
`pluginStandard`, `pluginIcon`, `createStandardMerger`, their retired option and
plugin types, and protocol error dependencies only for the fixed target. There
is no custom-merger compatibility wrapper. Review application-specific conflict
logic rather than silently discarding it. All `icon:value` declarations now
share one merge identity even when a value is unsupported by the CSS generator.

Keep raw base/variant/compound fragments until one final merge, with caller
classes last. Nested `cn` calls are not generally equivalent to one flat merge.
Keep one loaded runtime owner across recipe libraries and consumers; exercise
cross-package extension and `VariantProps`. See [Classes](classes.md) and
[integration authors](integration-authors.md) for the current API.

## 7. Review other affected behavior

For the current source, test Official's stronger `hidden` preflight: removing
`hidden`, not adding a display utility, reveals an element. Check field error
placement, direct component parts, Toggle disabled state, Swap/reduced motion,
Modal/Sheet visibility and Filter controllers where used. Custom Official
installation must retain the complete preset, including prose rules.

Custom preset authors must replace bare ordinary rules with `property:value`
rules or registered shortcuts. Remove `makeShorthandRules`, false prefixes,
`bareExclude` and empty enum values; do not bypass ownership with hooks.

Root-language conditions are optional. They inspect complete root HTML tags,
not local `lang` or the first language subtag. Rename custom breakpoints beginning
with reserved lowercase `lang-`. Use consistent tag spelling for earlier mergers;
the current fixed merger folds ASCII case in valid `lang-`/`!lang-` payloads only.
Do not reorder other conditions. Adding localization is not an upgrade requirement.

Check the actual installed CLI binary before changing scripts. `--check` checks
configuration; `--unmatched error` catches known/near-known prefixes, not every
retired or unrelated class. Do not treat either, or `cn`, as proof of migration.

## 8. Scan, verify and report

Start with broad searches, then classify hits; these are **not codemods**:

```sh
rg -n -g '!node_modules/**' -g '!dist/**' \
  'divide-[xy]|space-[xyac]-reverse|mask-g-(linear|radial|conic)' .
rg -n -g '!node_modules/**' -g '!dist/**' \
  '@preset\b|@custom[[:space:]]+theme|theme-|group/|peer/|data-(css-)?(theme|mode|group|peer)|dataset\.|classList|createMerger|createReciper|preset-(standard|icons)/merge|className[[:space:]]*:' .
```

Search additional ignored/shared source roots and persistence/controller code
explicitly. Document intentionally retained historical examples and third-party
state. Do not accept zero text-search hits as proof of correctness.

Rebuild generated CSS and application bundles; run the application's existing
type checks and tests. Add targeted assertions for:

| Boundary | Evidence required |
| --- | --- |
| Packages/runtime | Actual target exports, aligned resolutions, correct dependency placement and cross-package recipe extension |
| Utility generation | New divider/reverse/mask tokens emit expected declarations, including `!` and ordered conditions; intended divider width is retained |
| CSS pipeline | Sources, safelists, shortcuts, CSS Modules and `@apply` work in production/minified output |
| UI context | SSR and client agree; root/nested mode/theme or role updates work; clearing a marker has intended behavior |
| Relations/components | Named and anonymous groups, preceding peers, hidden/disabled/error states and reduced motion where relevant |
| Visual/recipes | Palette/contrast comparisons, single/multi-element recipes, compound outputs and caller overrides |

Region output needs native `@scope`, `:scope`, `:is()` and `:where()` support;
check the application's supported browsers and CSS optimizer behavior rather
than assuming a successful compilation proves browser compatibility. Exercise
full/on-demand preflight; disabled preflight requires application variables.

For changes to the TeaCSS repository itself, also run `bun run check:generated`
and `bun run verify`. These are maintainer checks, not commands every consuming
application is expected to provide. Refresh the installed Skill/editor package
only to a version compatible with the selected runtime/compiler.

Report the baseline and verified target, changed files, conditional migrations
applied or deliberately skipped, checks actually run, visual differences and
remaining blockers. Restore code, manifest, lockfile and generated output
**together** when rolling back; do not pair new markup with old generated CSS.
