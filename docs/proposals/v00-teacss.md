# TeaCSS v0 - Current State

Status: implemented, workspace version 0.4.6, pre-1.0.

Syntax, package boundaries, integrations, and vocabulary may change before the
first stable release. Implemented changes update this record.

TeaCSS is an **LLM-friendly atomic CSS toolkit** whose tokens resemble CSS
declarations and make generated output predictable.

This is the single current-state record for TeaCSS v0, not an API or utility
catalog. READMEs and manifests define APIs, code and tests define behavior,
generated references and Storybook define vocabulary, and Git preserves history.

## Design

> **TeaCSS is designed first for language-model predictability. Brevity is
> secondary.**

- Tokens make emitted CSS easy to infer through explicit CSS-like names.
- State, responsive behavior, relations, selectors, and at-rules share one
  suffix-only `@` condition axis.
- Core owns mechanisms; presets own vocabulary.

## Token Language

A token has this shape:

```txt
(property:value | keyword)[!](@cond)*
```

```txt
p:4
m:-2
bg-color:red-500@hover@md
{p:4;text-color:white}@hover
```

Current language rules:

- Use colon syntax such as `p:4`, never dash syntax such as `p-4`. Negative
  values stay on the value side: `m:-4`.
- Built-in bare `keyword` names come from closed preset-owned vocabularies; they
  are not inferred CSS keyword shortcuts. Custom generator rules and shortcuts
  can add names. The standard preset currently owns the
  `hstack` / `vstack` / `centered` / `inline-centered` layout shortcuts, the
  `truncate` text shortcut, the `skeleton` visual-placeholder shortcut, the
  four `chevron-*` and four `triangle-*` directional marks, the
  `sr-only` / `sr-visible` screen-reader shortcuts, the six `transition-*`
  transition presets, the eight `reset-*` element profiles, the
  three `mask-g-*` generated-mask activators, `divide-x` / `divide-y`, and the
  four `space-*-reverse` modifiers. A bare name is reserved for behavior that
  no `property:value` token expresses: an alias that merely restates one is
  retired, which is why the former `static` / `relative` / `absolute` /
  `fixed` / `sticky` keywords are gone and `pos:*` is the only spelling,
  and why the former bare `backdrop-grayscale` / `backdrop-invert` /
  `backdrop-sepia` defaults are gone in favor of `backdrop-*:100`.
  `mask-g-*`, `divide-*`, and `space-*-reverse` stay generator rules rather
  than shortcuts because they register `@property` values and emit
  child-scoped selectors, and have no token to expand to. `theme-<name>` is
  the one dynamic bare family beside the closed list: a generator rule matches
  it only for variants the application declares with `@custom theme <name>`,
  and no `property:value` token expresses activating a variable scope.
- `$name` references a CSS variable, `$name|fallback` adds a fallback, and a
  fallback that is itself `$name` resolves recursively, so `$a|$b|2px` emits
  `var(--a, var(--b, 2px))`;
  `$name:value` defines a variable, and a trailing `!` requests important
  output.
- Conditions always follow the utility: write `p:4@hover` and
  `content:empty@::before`, never `hover:p:4` or
  `before:content:empty`. Multiple conditions are ordered AND conditions;
  `@!disabled` negates one. Negation emits only when the positive condition has
  a representable negative form: self/suffix conditions use `:not(...)`, and
  query-bearing at-rule parents plus media types such as `@!print` use CSS
  `not`. Negated prefixes, targets, pseudo-elements, and at-rules without a
  negatable prelude such as `@starting-style` remain unmatched.
- Conditions contributing different selector roles are assembled canonically;
  conditions within the same role retain their authored order.
- Core handles structural conditions on the subject (`@.class`, `@#id`,
  `@::before`) and targets (`@>li`, `@_p`, `@+span`, `@~span`); every identifier
  in a target must be one CSS accepts, so a lone `-` or a `-` before a digit
  leaves the token unmatched while `--custom`, `-webkit-any`, and `_private`
  resolve. Presets resolve named and arbitrary conditions; inside `@[…]` the
  implicit `&` is one simple selector, so a type selector must precede it —
  `@[li&]`, not `@[li]` or `@[&li]`. An unresolved condition leaves the token
  unmatched.
- `()` and `[]` are literal regions. Inside `[]`, `_` means a space and `\_`
  means a literal underscore. Unambiguous identifier positions preserve `_`,
  including `var(--my_var)`, `attr(data_label)`, and
  `env(safe_area_inset_top)`; ambiguous positions continue to use `\_`.
- Class-list composition surfaces split on whitespace only outside attached
  `[]` literal regions. This shared boundary covers runtime merging, shortcuts,
  variant groups, `@apply`, and compile-class without changing their quote or
  semicolon behavior.
- `{decl;decl}@cond` expands locally into atomic tokens and emits no group CSS.
  A group body may hold another group, and the outer chain lands after the
  inner one. Every class-list surface reads it, `@apply` included.
- Presets own concrete utility names, theme values, condition aliases, and
  property-specific value grammars. Standard preset values prefer explicit CSS
  spellings. Icons use `icon:<collection>-<icon-name>`, optionally followed by
  `?mask`, `?bg`, or `?auto`. `<icon-name>` is the collection's own kebab-case
  id; its camelCase spelling resolves to the same icon, and nothing else does.
- Official preset-owned shortcuts use bare keyword names without `:`; within
  official vocabulary, `:` remains the `property:value` separator. Core's
  custom shortcut mechanism remains syntax-neutral.

## Core Model

```txt
CSS entry -> resolved config -> transformers/extractors -> token set
token set -> parse -> condition resolution -> normalization
          -> rule matching -> generation -> tooling
```

- `@teacss/core` provides vocabulary-neutral parsing, extraction, shortcuts,
  static and dynamic rules, preflights, and layered generation.
- Default source extraction recognizes TeaCSS tokens in quoted markup and in
  valid unquoted HTML `class` values such as `class=p:4`, including condition
  distribution for `class={p:4;m:2}@hover`. JSX/TSX braced attributes remain
  host expressions; known JavaScript, TypeScript, JSX, TSX, and MDX file IDs
  are never reinterpreted as unquoted HTML. Source grouping uses the file ID to
  keep `.ts`/`.mts`/`.cts` on the host-language path and `.jsx`/`.tsx`/`.mdx`
  files on JSX raw-text semantics. `.tsx` additionally applies TSX generic-arrow
  disambiguation without imposing that TypeScript-only grammar on JSX or MDX;
  mixed documents retain conservative auto-detection. File-aware autocomplete
  uses the same unquoted attribute boundary.
- Rules may be asynchronous. Matched-token iteration and the generated-utility
  list exposed to preflights remain in input order; CSS remains deterministic
  under layer, parent, rule, and configured sorting, and does not depend on the
  order class names appear in scanned source. Among at-rule parents, non-width
  parents order lexically and width media queries emit last, so the mobile-first
  cascade they express has the final word. String tie-breakers use
  locale-independent UTF-16 code-unit order. `tokenConcurrency` changes
  scheduling, not results.
- Configuration candidates are prepared in isolation and committed only while
  current and valid; successful commits preserve the live generator identity.
- Plain theme objects deep-merge. Non-plain themes are atomic: a later
  non-plain value replaces the earlier value, `$reset` replaces it with a plain
  theme, and class-aware composition belongs in `extendTheme`. A non-empty
  plain overlay on a non-plain theme is rejected.
- The default internal layer order is `imports`, `properties`, `preflights`,
  `shortcuts`, `primitives`, then `utilities`; the Standard preset adds a
  `resets` layer between `preflights` and `shortcuts`. Equal rule bodies may
  merge selectors — except selectors containing a vendor-prefixed pseudo
  (`::-`/`:-` at a real pseudo position), which always emit as their own rule
  so a foreign-vendor pseudo cannot drop an unrelated selector's rule. Internal
  layers can optionally emit as native CSS `@layer`s.
- Generation returns layered CSS and matched-token data. Unmatched or
  unsupported values emit no CSS and stay silent by default. The opt-in
  `unmatched` config option (`"warn" | "error"`, default `"off"` everywhere —
  core, integrations, and the CLI's `--unmatched <mode>`) collects
  token-shaped candidates that matched no rule onto `diagnostics.unmatched`
  with lazily computed near-miss suggestions; only candidates with a known or
  near-known prefix are reported, blocklisted and matched-but-empty tokens
  never are, and `"error"` fails generation after listing the full set. With
  the default `"off"` nothing is collected and generation pays no diagnostic
  cost.
- `generate()` expands group syntax (`{a;b}@cond`) in explicit token-list
  inputs exactly as the source scanner does, so API validation matches build
  behavior.

## CSS Entry and Runtime

Applications configure TeaCSS in CSS, not in `teacss.config.*`:

```css
@preset "standard";
@source "./src/**/*.{ts,tsx}";
@safelist "bg-color:red-500 {p:4;m:2}@hover";
@custom { --color-brand-500: #0f766e; }
@custom theme ocean { --color-brand-500: #0e7490; }
@shortcut popup-surface "p:1 rd:2x bg-color:gray-200@hover";
@teacss;
```

- Entry discovery first accepts an existing file named by `package.json`
  `teacss.entry`; otherwise `index.css` and `src/index.css` qualify only when
  they contain a top-level empty `@teacss` statement. No preset is implicit.
- `@preset "standard"` selects the official standard vocabulary, and
  `@preset "articles"` selects the fixed semantic-descendant utilities
  `article:base`, `article:hans`, and `article:hant`, while
  `@preset "icons"` selects the official icon vocabulary. Each short name
  resolves from either `teacss` or its scoped preset package. Explicit package
  and local-file specifiers remain supported. `@source` declares include or
  exclude source globs; `@custom` defines theme variables and mode overrides,
  and `@custom theme <name> {}` / `@custom theme <name> dark {}` declare a
  named theme variant — a subtree-scoped override set activated by the bare
  `theme-<name>` class. Variant names are kebab-case with `dark`/`light`
  reserved; an invalid `theme …` prelude registers nothing and reports an
  `invalid-theme-prelude` diagnostic. A variant declaration must override a
  value the resolved base theme or a base `@custom` block already declares
  (entry order does not matter); a violation registers nothing and lands on
  the `undeclared` diagnostics channel beside `unknown`, in the build and the
  language service from one shared classify path. Declared variant names also
  assemble the concrete `theme-(<names>)` autocomplete template in the
  resolved config;
  `@shortcut <name> "<expansion>"` declares an application shortcut (later
  declarations of a name win) — the scoped-fragment mechanism: a
  `fragment@condition` token composes the fragment's inner conditions under
  the outer scope; `@safelist "<tokens>"` declares tokens that always
  generate regardless of scanning (the quoted whitespace-separated list
  accepts group syntax, multiple directives accumulate, duplicates collapse,
  and resolution maps them to the engine's `safelist` config); `@teacss`
  marks generated-CSS insertion. There is no `@theme` at-rule.
- Config resolution follows unconditional local `@import` statements
  recursively (cycle- and duplicate-safe): entry directives in imported
  files take effect at the import's position, relative `@preset`/`@source`
  paths rebase from the imported file's directory, and imported files join
  the config `sources` for watch invalidation. `.css` files matched by
  `@source` globs also register their `@shortcut` and `@safelist`
  declarations — only those two; other entry directives stay entry/import
  scoped. Matched files resolve in sorted path order before the entry's own
  declarations, so the entry and its imports win shortcut name conflicts
  while safelist tokens accumulate, and every matched `.css` file joins the
  config `sources`. Conditional imports, URLs,
  and missing files stay native. A bare `@teacss` inside an imported file
  does not mark the entry insertion point. Entry directives that stray into
  non-entry stylesheets are stripped from build output by the directives
  transformer and the PostCSS adapter; a stylesheet carrying a bare
  `@teacss` is the entry and keeps them for the splice step.
- `@teacss/config` resolves the entry and bounded local-preset graph. Watch
  recovery keeps the last valid config while tracking missing candidates.
  Its public loaders accept the CSS entry or inline config plus caller defaults;
  they do not expose ignored extra-config-source arguments.
- `@teacss/runtime` owns module, token, transformer, and task state shared by
  integrations. It runs the `pre -> default -> post` transformer pipeline,
  stages reloads in isolation, and atomically publishes config, modules, and
  tokens. Pre-commit failures preserve the active snapshot while watched config
  sources follow the latest resolved attempt; post-commit lifecycle failures
  report diagnostics without rolling back. Explicit CSS entries root relative
  pipeline globs at the resolved entry directory, and module filtering removes
  complete query/hash suffixes. Even a failed first config attempt publishes
  its error-derived source candidates so a later file creation can recover.
- `@teacss/directives` implements shared CSS authoring behavior for `@apply`,
  `@screen`, `theme()`, and `icon()`; its `/core` subpath exposes
  adapter-neutral semantics.

## Official Presets

`@teacss/preset-standard` provides the official utilities, theme, conditions,
shortcuts, preflights, autocomplete data, and merge footprints across common
layout, typography, visual, animation, SVG, accessibility, and interaction use.
Its `/constants` public subpath exports property value tables separately:
`*Values` contains only common property values, while `globalKeywords` is a
separate export that the runtime rule layer injects centrally.
`multiplierKeywords` is the supported scale-name export; the misspelled
`multiplerKeywords` remains as a deprecated compatibility alias.
Its color-only SVG utilities keep explicit TeaCSS names: `fill-color:*` emits
CSS `fill`, while `stroke-color:*` emits CSS `stroke`; each accepts one color.
Withdrawn draft property names are not retained as compatibility utilities:
`scroll-initial-target:*` is the supported current spelling instead of
`scroll-start-target:*`, and the removed Grid 3 proposal names
`item-direction:*`, `item-track:*`, `item-wrap:*`, `item-cross:*`, and
`item-pack:*` generate no CSS.

The Standard border-radius vocabulary uses the closed `rd:*` family, including
physical and logical side forms such as `rd-t:` and `rd-s:`, plus corner forms
such as `rd-tl:` and `rd-ss:`. No earlier long-form spelling is retained as a
compatibility alias. This class-prefix change does not rename
`theme.radius`, generated `--radius-*` variables, native CSS radius properties,
or the separate `corner:*` and `corner-shape:*` families.

The standard preset includes four fixed, theme-neutral flexbox shortcuts:
`hstack` expands to `d:flex flex-direction:row align-items:center`, `vstack`
expands to `d:flex flex-direction:column`, and `centered` expands to
`d:flex align-items:center justify-content:center`. `inline-centered` expands to
`d:inline-flex align-items:center justify-content:center`. They emit in the
built-in `shortcuts` layer, so later ordinary utilities can supply spacing,
sizing, or overrides. Equally conditioned and equally important layout
shortcuts form one last-token-wins merge family.

The standard preset also includes the bare `truncate` text Shortcut. It
expands to `overflow:hidden text-overflow:ellipsis white-space:nowrap` in the
built-in `shortcuts` layer, so later ordinary utilities can override any
default. `text-overflow:*` remains a one-property family; the property-shaped
`text-overflow:truncate` spelling is unmatched.

The standard preset also includes eight bare directional-mark Shortcuts.
`chevron-up` / `chevron-down` / `chevron-left` / `chevron-right` draw a stroked
corner — a square showing only its right and bottom borders, rotated — and
`triangle-up` / `triangle-down` / `triangle-left` / `triangle-right` draw a solid
one, the same box filled and clipped to three corners. Every declaration lands on
the host's `::after`, so a utility aimed at a mark carries `@::after`. All eight
form one last-token-wins merge family, because they own that one pseudo-element.

The standard preset also includes the bare `skeleton` visual-placeholder
Shortcut with this exact TeaCSS expansion:

```txt
rd:1x
border-style:none!
bg-image:none!
bg-clip:border-box!
shadow:none!
box-decoration-break:clone!
text-color:transparent!
outline-style:none!
user-select:none!
pointer-events:none!
cursor:default!
animation:skeleton!

vis:hidden!@::after
vis:hidden!@::before
vis:hidden!@>*

d:block@empty
h:3x@empty

rd-l:inherit@[:where(:first-child)]
rd-r:inherit@[:where(:nth-last-child(2))]

line-height:1@[:where([data-inline-skeleton])]
font-family:sans@[:where([data-inline-skeleton])]
```

It emits in the built-in `shortcuts` layer. The important visual reset,
interaction, and animation declarations intentionally resist ordinary
non-important utilities; the non-important radius, empty sizing, and inline
typography declarations retain normal layer precedence. Empty skeletons become
blocks with the existing `3x` height. Direct children and both pseudo-elements
are hidden. A present `data-inline-skeleton` attribute applies direct line
height `1` and the standard sans family, while the zero-specificity structural
conditions inherit edge radii.

`animation:skeleton!` reuses the standard gray skeleton animation and its
on-demand keyframes. Shortcut-level conditions apply to the skeleton selectors,
not to the generated keyframe resource. CSS synthesizes no loading or
accessibility semantics; components remain responsible for `aria-busy`,
`aria-hidden`, `inert`, and replacement content where appropriate. There are no
`skeleton:*` variants, aliases, component APIs, or generated accessibility
attributes.

The standard preset also includes six bare transition preset Shortcuts:
`transition-none`, `transition-all`, `transition-colors`,
`transition-opacity`, `transition-shadow`, and `transition-transform`. Each
expands to the token list
`transition-property:<preset> transition-timing:ease transition-duration:150`
in the built-in `shortcuts` layer, so later ordinary utilities can retune any
longhand. `transition:` itself accepts only the raw native shorthand forms —
`none`, a complete `[…]` value, `$var`, or a CSS-wide keyword — so the former
property-shaped preset spellings such as `transition:colors` are unmatched.

The standard preset also includes the bare `sr-only` and `sr-visible`
screen-reader Shortcuts. `sr-only` visually hides an element while assistive
technology still reads it; `sr-visible` restores static position, auto sizing,
visible overflow, and normal wrapping. They expand to declarations rather than
to a token list because no token spells the legacy `clip:rect(0,0,0,0)` hiding
stack. The former `sr:only` / `sr:visible` spellings are unmatched.

The standard preset emits a low-specificity foundational reset and theme
variables by default. `preflight: "on-demand"` retains the reset and emits only
variables referenced by generated utilities or the reset itself;
`preflight: false` disables both. Element-local
`reset:*` profiles remain explicit utilities and still generate without the
preflight. They are preset-owned shortcuts with bare class names, never
`property:value` utilities: `reset` is not a CSS property and each profile is
an opaque bundle. They expand to declarations rather than to a token list
because no token spells `-webkit-appearance`, `font: inherit`, `font: unset`,
or the `list-style` shorthand. Eight profiles exist, only where ordinary
utilities cannot express the delta —
`reset-heading` (the `font` shorthand), `reset-list` (the `list-style`
shorthand), and `reset-button`, `reset-select`, `reset-textarea`,
`reset-input` (which need `-webkit-appearance` and `font: inherit`), plus
`reset-checkbox` and `reset-radio`, which drop the typography half of the
control bundle because a void element renders no text and differ only by the
radius that keeps each shape.
Element deltas that are plain token combinations carry no profile: links use
`text-color:inherit decoration-line:none` and list items use
`d:block text-align:unset`. There is no generic input profile or CSS `all`
reset. Resets emit into the `resets`
layer, ordered before `shortcuts`, so any shortcut or utility that sets the
same property wins the cascade.

Named theme variants land in `theme.themes` (the Standard default is an empty
record) and emit with the theme preflight: after the base `:root` and mode
blocks, each variant emits `:where(.theme-<name>){…}` with its variables
(every scalar scale plus colors), and each of its non-default modes — entry
variants carry only the color-only `dark` — emits last as
`:where(<mode> .theme-<name>,.theme-<name>:is(<mode>),.theme-<name> <mode>){…}`
with the configured mode selector, covering mode-above, same-element, and
mode-below arrangements. Everything stays zero-specificity: source order
resolves same-element collisions and custom-property inheritance resolves
nested scopes, so a subtree re-skins by toggling one class with no
regeneration. On-demand preflight filters variant entries through the same
referenced-variable closure as mode entries. The `theme-<name>` activator is
a Standard dynamic rule that matches declared variants only and emits the
single internal `--T-theme: <name>` indicator — the token stays matched (no
unmatched noise, inspector-visible, devtools show the active variant) while
the variant CSS itself comes from the preflight. An undeclared `theme-*`
name matches nothing, and because `@apply` and compile-class inline a
utility's own declarations, they carry only the indicator: themes activate
through the literal class.

Standard keyword vocabularies keep the escape hatch open: every direct
`prefix → property` rule accepts `[…]` and `$var` forms, and a `[…]` value
receives exactly two checks — the structural validation (balanced brackets,
parentheses, braces, and quotes, and no top-level `;`) and, where the native
grammar has a fixed top-level arity, a component-count budget equal to that
native range (an `outline-offset` bracket carries one component; a
`border-width` root bracket carries one to four while sides carry one).
Nothing else runs inside brackets: no keyword tables, no value-type filters,
and no rewriting — bracket values are emitted verbatim, so keyword, range, and
grammar validation bind bare spellings only, and static `valueMap`
normalizations such as `grid-auto-flow:row-dense` → `row dense` do not apply
inside `[…]`. A lone bracketed dashed ident decodes to `var(--x)` uniformly
(`anchor-name:[--btn]` and `anchor-scope:[--card]` alike); literal dashed
idents are written bare. Prefixes that write `--T-*` custom-property slots
(the shadow, filter, transform, divide, and scrollbar components and the
gradient/mask stops) reject CSS-wide keywords in every spelling — the
full-surface spellings (`box-shadow:`, `text-shadow:`, `scrollbar-color:`)
carry them. Wherever a bare CSS number, dimension, or percentage resolves, the
complete css-values-4 number grammar is accepted (leading sign and scientific
notation) on the same scale; spellings that resolve through the shared number
helpers normalize their numeric text. Bare numbers on `offset-distance:` and
`text-indent:` ride the shared `--spacing` scale with spacing theme keys like
every other spacing-scale length utility. `position-vis:*` accepts both Anchor Positioning keyword
generations (`anchor-valid`/`anchor-visible` and the shipped-browser
`anchors-valid`/`anchors-visible`), each emitted verbatim. `letter-spacing:*`
carries the optical `Nx` ladder paired with `font-size:Nx` (larger steps are
tighter) plus the width-ordered intent keywords
`tighter | tight | wide | wider`.

`@teacss/preset-icons` loads qualified icon resources and generates pure-CSS
mask or background utilities with no runtime script. Select it with
`@preset "icons"`. It bundles four collections — `lucide`, `carbon`, `flagpack`, and `crypto`
(Iconify's Cryptocurrency Color) — whose data comes from the matching `@iconify-json/*` dependencies and resolves as a
module import, so generation never reaches the network, a registry, or the
filesystem. Each dataset is imported only when one of its icons is used. Any
other collection resolves only from data the caller supplies through
`collections`; collection-prefix matching uses the bundled names plus those
configured ones.

`@teacss/preset-articles` provides fixed semantic-descendant utilities for
readable long-form HTML: `article:base` for mixed Latin and CJK, and
`article:hans` and `article:hant` for simplified and traditional Chinese. Each
emits an explicitly ordered set of zero-specificity rules for supported semantic
descendants. The Chinese variants add CSS Text 4 spacing and punctuation
trimming, strict line breaking, Han leading, inter-character justification, and
paragraphs separated by space rather than indented, and they pin `pre` to
`horizontal-tb` so code never rotates, with a physical margin that clears the
text whichever way the article runs. Upright two-digit runs (縦中横) are left
out: no engine has shipped `text-combine-upright: digits`, and `all` needs an
inline wrapper no scope-level rule can supply. Direction itself is not a
variant: an ordinary `writing-mode:` utility composes with either script, and
the logical properties throughout the set turn with it. Only the Chinese
variants declare on the article scope, and only the face, glyph set, and reading
measure, which are inherited or axis-relative and so cannot be set per
descendant. Applications compose width, centering, root typography, inherited
color, responsive behavior, and descendant overrides with ordinary utilities.
Muted article values derive from `currentColor`; preset-standard is optional.
The presence attribute `data-teacss-article-exclude` removes the marked element
and its complete subtree from direct article selectors without resetting
inheritance. Conditions resolve on the article scope before descendants are
appended; pseudo-element article conditions remain unmatched. The utility
defaults to the built-in `shortcuts` layer (`LAYER_SHORTCUTS`). Under the
default layer order, ordinary utilities in the `utilities` layer emit later.
The preset adds no options, compatibility vocabulary, preset-specific layer,
theme variables, invert utility, or merge plugin. Select it with
`@preset "articles"`. Its fixed rule is enumerable and prefix-suggestible
through TeaCSS autocomplete.

`@teacss/rule-helpers` supplies framework-neutral builders, CSS identifier
primitives, and constants for preset authors. Reusable TeaCSS value resolvers
and theme-variable helpers are available from `./value-resolvers`; lightweight
top-level scanners are available from `./css-syntax`; complete CSS grammar
validators and numeric type inference are available from `./css-value-syntax`.
Its public helpers follow the suffix-only condition model; the retired
property-side pseudo and variant helper APIs are not exported.

## Package Boundaries

| Layer | Packages | Responsibility |
| --- | --- | --- |
| Engine | `@teacss/core`, `@teacss/config`, `@teacss/runtime`, `@teacss/autocomplete`, `@teacss/rule-helpers` | Parsing and generation, CSS-entry resolution, integration state, completion candidates, and shared rule/value/CSS grammar helpers. |
| Classes | `@teacss/classes` | Generator-independent class joining, typed recipe composition, conflict resolution, extension, and plugin APIs. |
| Presets | `@teacss/preset-standard`, `@teacss/preset-articles`, `@teacss/preset-icons` | Official vocabulary and the fixed semantic-descendant utility. |
| CSS adapters | `@teacss/directives`, `@teacss/vite`, `@teacss/postcss`, `@teacss/rsbuild`, `@teacss/astro`, `@teacss/bun`, `@teacss/cli` | Shared directives plus build-system and command-line integration. |
| Tools | `@teacss/inspector`, `@teacss/language-service`, `@teacss/language-server`, `@teacss/vscode` | Development inspection and editor intelligence from transport-neutral service through LSP and VS Code. |
| Facade | `teacss` | Official `cn`, integration-owned `recipe`, and Standard preset constants from the root entry, plus `core`, `preset-standard`, `preset-articles`, and `preset-icons` subpaths. |

Standard vocabulary is never hard-coded into Core. Low-level integration APIs
stay in their owning packages: `@teacss/directives/core` shares directive
semantics, and `@teacss/runtime/source-generation` shares Node source
aggregation. CLI, directives, inspector, language service/server, and the
separately packaged private VS Code extension are not implied `teacss/*`
subpaths.

The facade installs its runtime class helpers, engine core, and official
presets directly. It has no build-adapter exports or adapter dependency
declarations. An application installs and imports the matching
`@teacss/vite`, `@teacss/astro`, `@teacss/rsbuild`, `@teacss/postcss`, or
`@teacss/bun` package directly. The CLI remains a separate `@teacss/cli`
installation. This keeps build ownership explicit and unused hosts out of an
application's dependency graph.

The term recipe is reserved for typed runtime composition created by an
integration-owned `recipe`, including `teacss#recipe`.
`createReciper` is the integration mechanism used to construct that
`recipe`, not a second recipe concept. Core and preset rules remain
utilities; rule-layer tokens that emit a coordinated declaration set are
composite utilities, not recipes. The retired Core structured-rule use of the
word recipe has no public contract and must not be presented as the current
recipe model.

## Runtime Recipes

The normal application reciper is `teacss#recipe`. It is bound once to the
exact official `cn`, so standard and icon conflicts resolve independently
inside every resolved class.

Every recipe function carries a read-only, non-enumerable, deep-frozen
`config` introspection snapshot; the `RecipeIntrospection` type is exported
from both `@teacss/classes` and the default `teacss` entry: `anatomy` lists the
declared `className` object keys (empty for single-element recipes),
`variants` maps each axis to its choice names, `defaultVariants` reports
declared defaults with booleans normalized to `"true"`/`"false"`, and
`compoundVariantCount` counts the declared compound entries. Extension reflects
the merged variant space. Tooling enumerates the full variant surface from
`config` instead of parsing source.

A primitive-string top-level `className` value defines a single-element recipe:

```ts
import { recipe, type ClassProp, type VariantProps } from "teacss";

const badge = recipe({
  className: "d:inline-flex align-items:center p:2",
  variants: {
    tone: {
      neutral: "bg-color:gray-100 text-color:gray-900",
      accent: "bg-color:blue-500 text-color:white",
    },
    disabled: {
      true: "opacity:50 pointer-events:none",
    },
  },
  defaultVariants: {
    tone: "neutral",
    disabled: false,
  },
  compoundVariants: [
    {
      tone: "accent",
      disabled: true,
      className: "font-weight:700",
    },
  ],
});

badge({
  tone: "accent",
  className: "p:4",
}); // string
```

Single-element variant choices and compound `className` values are primitive
strings. The recipe call accepts shared selections plus `ClassProp` and returns
the merged class string directly. `className` is appended for that call;
`class` is never an alias.

A non-empty object top-level `className` value defines a multi-element recipe:

```ts
const button = recipe({
  className: {
    control: "d:inline-flex align-items:center p:2 p:4@md",
    icon: "inline-size:4x",
    label: "",
  },
  variants: {
    size: {
      small: {
        control: "p:2",
        icon: "inline-size:3x",
      },
      large: {
        control: "p:4",
        icon: "inline-size:5x",
      },
    },
    disabled: {
      true: {
        control: "opacity:50 pointer-events:none",
      },
    },
  },
  defaultVariants: {
    size: "small",
    disabled: false,
  },
  compoundVariants: [
    {
      size: "large",
      disabled: true,
      className: {
        control: "font-weight:700",
        icon: "inline-size:6x",
      },
    },
    {
      disabled: true,
      classKeys: ["control", "icon"],
      className: "opacity:80",
    },
  ],
});
const classes = button({
  size: "large",
});

classes.control({
  disabled: true,
  className: "p:6",
});
classes.icon();
classes.label();
```

Every object key is an ordinary named class. `root` is allowed but has no
special meaning and is not required. Multi-element variant choices are always
class-target maps; omitted targets contribute nothing. Each compound uses
exactly one of two forms: a non-empty `className` target map, or a
primitive-string `className` paired with a non-empty `classKeys` array that
broadcasts the class to every listed effective named class. The array may name
classes declared by the current recipe or inherited from its parent, and it
must be dense, non-empty, duplicate-free, and free of unknown names. The forms
are mutually exclusive. Matching compounds contribute to their selected
classes in compound declaration order.

The recipe call captures shared selections and lazily returns one readonly
resolver per effective named class.

Each named resolver accepts every effective variant plus `ClassProp`. A local
selection overlays the captured recipe selection for that invocation only,
re-evaluating compounds without changing sibling resolvers or later calls.
`className` is read and appended only by the selected resolver; a multi-element
recipe call does not accept `class` or `className`.
`class`, `className`, and `classKeys` are reserved variant names; `parts`,
`styles`, and `styleKeys` are available as ordinary variant names. Named class
keys cannot be `class`, `className`, `then`, `toJSON`, `toString`, or
`valueOf`. Nested `compoundVariants[].classKeys` is the broadcast target
selector described above. The retired top-level definition field `styles` and
former nested `parts` selector are not aliases.

For a definition without `extend`, the top-level `className` value is the mode
discriminator: a primitive string means single element, while a non-empty
object means multiple named classes. An object with only one key still returns
a class-resolver object. An extending child may omit `className` and inherit
the parent's mode and effective named classes. Definition data is compiled
into an immutable snapshot.

The repeated `className` spelling is resolved by its boundary.
`definition.className` supplies base classes and selects the string or object
mode. `compoundVariants[].className` supplies the compound output: a string in
single-element mode, and either a named-class target map or a string paired
with `classKeys` in multi-element mode. Caller `className` is accepted by a
single-element recipe call or one named resolver; a multi-element recipe call
itself accepts shared selections only.

A variant whose effective choices include `"true"` or `"false"` is
boolean-capable. For a one-sided `"true"` variant, boolean `true` is
branch-backed while boolean `false` is a distinct branchless state. The
branchless side contributes no variant fragment but remains available to
defaults, recipe selections, resolver-local selections, and compound matching.
The undeclared string `"false"` remains invalid. `null` explicitly disables a
selection; omission or `undefined` falls through to the applicable default or
captured selection.

Responsive and stateful behavior stays in static suffix-condition values such
as `p:4@md` and `bg-color:blue-600@hover`. Recipe props do not add responsive
objects or a runtime screen transformer.

`VariantProps<R>` extracts the top-level selection schema and excludes caller
classes. Components combine it with `ClassProp`; a single-element component
passes the caller class to the recipe call:

```ts
type BadgeProps = VariantProps<typeof badge> & ClassProp;

function badgeClassName({ className, ...variants }: BadgeProps) {
  return badge({ ...variants, className });
}
```

A multi-element component passes it to the selected named resolver:

```ts
type ButtonProps = VariantProps<typeof button> & ClassProp;

function buttonClassName({ className, ...variants }: ButtonProps) {
  const classes = button(variants);
  return classes.control({ className });
}
```

One parent may be extended through the exact reciper that created it. A child
may omit `className` to inherit the parent's mode, base fragments, and existing
named classes. If the child declares `className`, it must keep the same
primitive-string or object mode; an object child may add new class names:

```ts
const primaryBadge = recipe({
  extend: badge,
  className: "bg-color:blue-500 text-color:white",
});

const primaryButton = recipe({
  extend: button,
  variants: {
    emphasis: {
      strong: {
        control: "font-weight:700",
      },
    },
  },
});
```

Parent base classes, variants, choices, compounds, and defaults are inherited
under the documented parent-first ordering, while child declarations extend
or replace their corresponding state. Cross-mode extension is rejected, and
extension chains are flattened at definition time.

Typed definitions require a single finite, statically stable schema. Optional,
union-valued, or open index-signature key sets for object-form `className`
maps, variants, or choices are rejected because they would expose resolvers or
selections that may not exist in the selected runtime branch. A union-typed
parent is likewise rejected; callers narrow conditional schemas and parents
before `recipe()`. Finite required named interfaces are accepted without a
string index signature. `__proto__` is reserved as a statically unsafe schema
name.

`@teacss/classes` exports `createReciper({ merge })` and no pre-bound
reciper. Each integration binds its own merger and exports the resulting
reciper; `teacss` lazily creates the official `recipe` from its
standard-and-icon `cn` so `cn`-only consumers can tree-shake the recipe
compiler. `createReciper` is not exported from `teacss`, there is no default
merger, and there is no `merger` option alias. The type-only
`Reciper` return type is exported from `@teacss/classes` so downstream
declaration builds can name an integration-owned reciper without expanding its
generic contract.

`@teacss/classes` also exports the attribute helper
`omitAttributes(attributes, ownedNames)`: it returns a shallow copy of
`attributes` without the entries whose names appear in `ownedNames`, compared
case-insensitively (HTML attribute names are case-insensitive). The input is
not mutated, only own enumerable entries are copied, and symbol-keyed entries
are preserved. Component authors use it to strip component-owned attributes
before spreading the rest onto an element. The default `teacss` entry
re-exports it, so normal applications import it alongside `cn` and `recipe`.

Each reciper owns a private exact-identity extension registry. Recreating a
custom reciper with the same merger, loading another physical or versioned
runtime, or using a parent and reciper from different loaded provider-package
instances does not preserve extension identity even when TypeScript
declarations are compatible. Normal recipe libraries therefore peer-depend on
and externalize `teacss`. Custom integrations peer-depend on
`@teacss/classes`, export the exact reciper used for every parent intended for
downstream extension, and are themselves deduplicated by consumers.
Deduplicating only `@teacss/classes` is insufficient when the custom-reciper
provider itself is duplicated. `VariantProps` extraction does not require
runtime identity; only `extend` does.

## Runtime Class Merging

Merging is shape-driven and independent of CSS generation:

```ts
import { cn } from "teacss";

cn("p:4 d:flex", "p:8"); // "d:flex p:8"
cn("p:4", "p:invalid"); // "p:invalid"
cn("p:4", "p-x:8!"); // "p:4 p-x:8!"
cn("reset-list", "reset-heading"); // "reset-heading"
cn("d:block", "reset-list"); // "d:block reset-list"
```

- Only tokens with the same ordered condition sequence can conflict. When
  importance differs, the important footprint removes a non-important token
  only when it fully covers that token; partial overlaps survive. With equal
  importance, precise mode removes an earlier footprint only when the later one
  covers it, while symmetric mode uses any intersection. Preset plugins refine
  composite semantics, and surviving tokens keep their original order.
- Merge does not validate values or restore an earlier token when a winning
  value emits no CSS.
- In the composite families whose components each write one native property —
  `filter`, `backdrop-filter`, `box-shadow`, and `scrollbar-color` — an
  important component writes that property with `!important`, so an ordinary
  whole-surface token sharing its condition sequence can never apply and is
  removed whatever the authored order. A whole-surface token survives when no
  component is important, or when the important one carries different
  conditions.
- Class values accept readonly arrays and tuples. Tagged-template literal and
  expression segments concatenate exactly, so callers author the whitespace
  between separate tokens. Group-like braces inside attached `[]` values and
  `()` CSS functions remain literal. Finite named interfaces are accepted as
  class dictionaries and static conflict tables; runtime protocol validation
  checks their conflict atoms.
- `reset:*` forms one isolated conflict family: profiles replace one another
  without conflicting with ordinary property utilities.
- Bare kebab `theme-*` names form one isolated conflict family the same way:
  a later theme variant class replaces an earlier one and never conflicts
  with ordinary property utilities. Like all merging this is shape-driven —
  `cn` does not check the declared theme list.
- Canonical `icon:*` tokens share the icon footprint. Non-canonical forms are
  opaque, so different raw strings survive and exact duplicates keep only their
  last occurrence.
- The standard and icon presets export preset-local `cn` functions and
  self-contained `pluginStandard` and `pluginIcon` merge plugins. The `teacss`
  `cn` composes both plugins; custom vocabularies compose plugins through
  `createMerger()`.
- `createMerger()` validates its options, cache bound, conflict shape, plugin
  names, and hook types at construction. Normal and tagged calls share one
  bounded input LRU. Resolver plugins may publish `resolveFamily()` scope
  metadata; unscoped resolvers remain global. Only own option and plugin fields
  participate, so inherited prototype state cannot change the merger.

## Tooling and Quality Gate

Build integrations share the CSS entry, runtime, generator, and directives.
Implicit source discovery skips dependency and common build-output directories;
an explicit `@source` is authoritative and may include those directories, while
an adapter's explicitly configured ignore patterns still apply.
Vite production builds finalize generated rules after module collection, pass
them through the configured CSS transform/minifier, and hash the final
stylesheet together with dependent JavaScript references. PostCSS directory
dependencies and Rsbuild context dependencies cover positive `@source` roots so
new matching files invalidate a build;
multiple PostCSS insertion points emit each generated layer at most once, and
Rsbuild preserves custom entry tests alongside its directive CSS matcher. Bun's
programmatic `watchTeacssBuild()` session installs known watch roots before
building, stabilizes tracked or newly discovered inputs without looping on
unrelated writes, replaces failed watchers, and shares concurrent disposal; each
CLI watch call likewise returns its own disposable session and prunes
dependencies removed by a successful reload.
Recoverable CLI watch errors do not change an embedding process's exit code.
The inspector exposes live Vite data only when both the request `Host` and the
actual socket peer are loopback. Editor features flow from autocomplete through
the language service and stdio server to VS Code. Recognized class attributes
receive unmatched-token warnings by default, with generator-validated near-miss
Quick Fixes; URLs and ordinary strings remain outside that diagnostic surface.
The status-bar project view and CLI `--check` expose the resolved entry,
presets, source coverage, and vocabulary counts without generating CSS. The
CLI requires `--preset standard` explicitly when no CSS entry supplies a
vocabulary; it has no integration-specific preset fallback.
Find References searches equivalent tokens throughout the active entry's
`@source` graph. The editor class normalizer orders confirmed utilities by the
generator's actual CSS output while preserving unknown classes in place.

The `teacss.colorPreview` setting controls both source-document and initial
completion color swatches. When enabled, the language service derives
completion colors from ordered matched rule fragments instead of running full
CSS generation per candidate. A candidate-level color failure degrades only
that item. When disabled, completion skips candidate color resolution and
returns ordinary completion items while preserving labels, replacement data,
and list order. Multiline `@custom` values are split into valid single-line
semantic tokens with UTF-16 positions. The VS Code extension keeps activation
lightweight and lazy-loads its language client only after detecting an explicit
root or TeaCSS CSS entry (or after a manual restart). Entry discovery remains
live while idle and after a parent context loads, including nested custom
`package.json` targets that do not exist yet; the nearest CSS entry owns the
document.

The language server watches active config sources and entry topology precisely.
Its broad CSS fallback exists only before an entry is active. Root-scoped
conventional-entry watchers and exact targets discovered from nested manifests
then preserve live topology. Nested-manifest scans and entry-topology reload
filtering skip `node_modules`, `dist`, `.temp`, `.cache`, and `.git`; active
config sources remain watched even there. Clients that support workspace
folders can add or remove roots without restarting the server. Open CSS
diagnostics are republished after config reloads and effective-root changes.
Semantic-token refresh is limited to syntax-highlight enablement, strict
annotation matching, effective root, and loaded-context changes.
Settings are normalized at the server boundary; incremental updates preserve
omitted nested fields, roots contain only strings, rem ratios remain finite and
positive, and completion limits are clamped to whole numbers from `0` through
`10,000`.

`bun run verify` is the local and release gate: dependency audit, lint,
typecheck, dependency-ordered builds, packaging checks, example builds,
generated-artifact checks, and tests. Every public workspace package must have
a built `dist`; the packaging check inspects Bun's actual tarballs, including
rewritten workspace/catalog ranges and executable modes. Public declarations
retain JSDoc so working migration aliases remain visibly deprecated.
Dependency-audit allowances are exact advisory,
package-version, and dependency-path tuples rather than global advisory
suppression.
