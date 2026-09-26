# TeaCSS v0 Current State

Status: implemented, workspace version 0.6.0, pre-1.0.

TeaCSS turns class tokens and a CSS entry into generated CSS. Its declaration-like
syntax makes output predictable for developers and language models. Runtime
`cn` and `recipe` compose class strings; generation determines which tokens emit CSS.

This document records the current architecture and behavior. Package READMEs
cover APIs and detailed usage; code and tests define exact behavior; the published
Skill and Storybook describe vocabulary. Pending changes belong in
[specs](../specs/index.md), reusable research in [knowledge](../knowledge/index.md),
and previous states in Git.

## Reading map

| Question | Section |
| --- | --- |
| What does each part own? | [System boundaries](#system-boundaries) |
| How are classes written? | [Language contract](#language-contract) |
| How does configuration become CSS? | [CSS generation](#css-generation) |
| Which vocabulary and defaults are available? | [Presets](#presets) |
| How are class strings and component variants composed? | [Runtime classes](#runtime-classes) |
| How do hosts, CLI, and editors connect? | [Integrations and tooling](#integrations-and-tooling) |
| What does verification establish? | [Quality gate](#quality-gate) |

## System boundaries

TeaCSS favors predictable, explicit CSS-like names over brevity. One suffix
condition model covers state, responsive behavior, relations, selectors, and
at-rules. Core owns mechanisms; presets own vocabulary. Unsupported input stays
unmatched rather than producing guessed CSS.

```text
Build:   CSS entry -> configuration -> source tokens -> generation -> CSS
Runtime: class fragments -> cn / recipe -> class string
```

Runtime composition does not make dynamically assembled tokens visible to the
build. Candidates must be scanned, safelisted, or supplied explicitly to Core.

| Responsibility | Packages |
| --- | --- |
| Parsing, matching, CSS generation, preflights, and layers | `@teacss/core` |
| Entry resolution and shared source, transformer, watch, and task state | `@teacss/config`, `@teacss/runtime` |
| Fixed class joining, conflict resolution, and recipes | `@teacss/classes` |
| Vocabulary and rule-author support | `@teacss/preset-*`, `@teacss/rule-helpers` |
| CSS directives and build adapters | `@teacss/directives`, `@teacss/vite`, `@teacss/postcss`, `@teacss/rsbuild`, `@teacss/astro`, `@teacss/bun`, `@teacss/cli` |
| Completion, inspection, and editor intelligence | `@teacss/autocomplete`, `@teacss/inspector`, `@teacss/language-service`, `@teacss/language-server`, `@teacss/vscode` |
| Application facade | `teacss`: official `cn`, `recipe`, `omitAttributes`, constants, Core, and preset subpaths |

Applications install and import their scoped build adapter directly. The facade
neither installs unused hosts nor exports adapter subpaths; the CLI is separate.
Standard vocabulary is not hard-coded into Core.

## Language contract

### Token shape and values

```text
(property:value | shortcut)[!](@condition)*
```

- Use colon syntax: `p:4`, not `p-4`. Negative values follow the colon: `m:-2`.
- Importance follows the value and precedes conditions: `p:4!@hover`.
- `$name` reads `var(--name)`; `$name|fallback` supplies a fallback;
  `$name:value` defines a variable.
- Brackets carry arbitrary CSS values: `w:[calc(100%_-_1rem)]`. Inside them,
  `_` represents a space and `\_` preserves a literal underscore where ambiguous.
- Presets define accepted values per prefix. Unsupported values emit no CSS;
  bracketed values remain raw where allowed, subject to structural validity and
  each property's component limit.

Custom-property declarations preserve raw underscores. Bracket and `$var` forms
must decode successfully; they never fall back to unchecked raw text. Values
cannot cross declaration boundaries: mismatched containers, top-level semicolons,
and unclosed comments/strings are rejected. Complete nested containers and quoted
semicolons remain valid. Source extraction still determines which complete tokens
reach these checks; explicit token arrays bypass extraction.

### Bare names and shortcut ownership

Bare names are reserved for shortcuts. Atomic rules require `property:value`,
including activation and toggle behavior. Parser `keyword` is a lexical category,
not proof that a name belongs to a shortcut.

Standard owns no shortcuts. Application `@shortcut`, Core `shortcuts`, Official's
catalogue, and generated `css-*` shortcuts supply registered compositions.
Ordinary rule input and its effective matcher must both contain a top-level
colon (`keyword === false`). Static bare effective names throw `TypeError` after
configuration hooks and on live index rebuilds; dynamic bare names never reach
the rule handler. Hooks cannot turn an unregistered bare input into an ordinary
utility. Only an unchanged, registered shortcut expansion carries internal prefix
access; caller-created expansion arrays and contexts cannot grant that access.

Activators use explicit values: `space-{x,y,a,c}-reverse:on` and
`mask-g-{linear,radial,conic}:on` accept only `on`. Dividers use
`divide-x-width:1` / `divide-y-width:1`. Role, mode, group, and peer markers live
in DOM attributes. Retired tokens emit no CSS and receive no built-in aliases.
Rule helpers reject bare names, `false` prefixes/names, `bareExclude`, and empty
enum values; `makeShorthandRules` is not exported.

### Conditions

Conditions follow the complete token and are ordered AND operations:

```text
bg-color:red-500@hover@md
content:empty@::before
d:none@[li.active&]
```

Core handles subject selectors such as `@.class` and target selectors such as
`@>li`; presets add named and arbitrary conditions. `@!disabled` negates a
condition only when CSS can represent the negative form. Unresolved or malformed
conditions leave the whole token unmatched.

Standard's `@lang-<tag>` suffix tests only the current HTML document's root
`html:root[lang]`. It compares the complete attribute value, ignoring ASCII case
without trimming: `@lang-zh` matches `lang="zh"` or `lang="ZH"`, but not
`lang="zh-CN"`. Tag spelling is ASCII case-insensitive: `@lang-zh-CN` and
`@lang-zh-cn` identify the same language. `@lang-zh`, `@lang-zh-CN`, and
`@lang-zh-Hans` are independent conditions with no parent matching or fallback.
Local `lang` and role/mode regions cannot override it. Root, descendant, target,
and pseudo-element styles share the same source; changing root `lang` needs no
regeneration, preflight, or runtime listener. Each iframe uses its own root;
Shadow DOM and independent XML/SVG language propagation are unsupported.

The lowercase `lang-` prefix is reserved before breakpoint fallback. Tags follow
BCP 47 structure, including extlang, script, alphabetic/numeric region,
variant, extension, private-use, and grandfathered forms. Examples include
`zh-Hans-CN`, `es-419`, `de-1996`, `en-u-ca-gregory`, `x-project`, and `i-klingon`.
Validation checks tag structure, not registry membership or preferred aliases;
unknown well-formed tags can match. Non-ASCII characters, empty/invalid subtags,
underscores, whitespace, wildcards, punctuation other than hyphens, and escapes
remain unmatched even if an identically named breakpoint exists. `@max-<name>`
keeps existing breakpoint semantics. Language lists, alias canonicalization,
locale inference, and subtag fallback are absent.

Language uses a subject suffix `:is(:where(html:root)[lang="tag" i],
:where(html:root)[lang="tag" i] *)`. Generated attribute values use ASCII lowercase;
class selectors keep the authored token spelling. Each guard contributes
`0,1,0` specificity before existing wrappers; `space-*` / `divide-*` remain zero specificity.
`@!lang-en` negates the full match, including missing/empty root language.
Chains are AND; repeated suffixes retain ordinary behavior and contradictory
languages never match. Other conditions, shortcuts, `@apply`, and CSS Modules
retain their normal composition; application classes stay local in CSS Modules.
Applications own translation, direction, and initial SSR language.

Selector roles assemble in canonical order; conditions within the same role
retain authored order. Inside `@[…]`, a type selector precedes the implicit
subject: use `@[li&]`, not `@[li]` or `@[&li]`. Structural selectors respect CSS
identifier, escape, comment, whitespace, and pseudo-element rules. Invalid
compounds, delimiters, and pseudo-element chains remain unmatched.

### Groups

`{p:4;text-color:white}@hover` expands to atomic tokens with the outer condition
appended to each member. Groups may nest up to five levels and work in scanned
classes, explicit token lists, safelists, shortcuts, `@apply`, and compile-class.
Each enclosing condition applies to every nested member.

Generated selectors name the expanded atoms. A literal group left in a DOM class
attribute cannot match them. Expand groups with `cn` / `recipe` before rendering,
or use a supported transformer such as `:css:` to rewrite markup to generated
classes. `@apply` and safelists accept groups without rewriting unrelated markup.

## CSS generation

### 1. Resolve the CSS entry

Applications select vocabulary and sources in CSS; no preset is implicit:

```css
@presets "standard,official";
@source "./src/**/*.{ts,tsx}";
@safelist "bg-color:red-500 {p:4;m:2}@hover";
@custom {
  --color-brand-500: #0f766e;
}
@custom dark {
  --color-brand-500: #0e7490;
}
@shortcut popup-surface "p:1 rd:2x bg-color:gray-200@hover";
@teacss;
```

Entry discovery checks an existing `package.json#teacss.entry`, then conventional
`index.css` or `src/index.css` files containing a top-level empty `@teacss;`.

| Directive | Responsibility |
| --- | --- |
| `@presets` | Select vocabulary by short name, package, or local module. |
| `@source` | Add or exclude source globs relative to the declaring file. |
| `@safelist` | Include tokens independently of scanning; declarations accumulate and duplicates collapse. |
| `@custom` | Define scalar theme values in namespaces supplied by enabled presets. |
| `@primary`, `@neutral`, `@focused`, `@success`, `@warning`, `@failure`, `@general` | Declare selectable physical palettes for each role. |
| `@shortcut` | Define an application composition; later declarations win. |
| `@teacss` | Mark the generated CSS insertion point. |

`@custom` is not a container for arbitrary CSS variables or structured theme
records. Standard emits mode-specific overrides only for palette and semantic
colors. `@presets` accepts one quoted comma-separated list, preserves order and
case, and accumulates across declarations/imports. Each imported relative module
path is rebased separately. Empty items, nested directives, missing semicolons,
escaped commas and old `@preset` fail with diagnostics. Commas are literal
separators; use a wrapper module for a path containing a comma. Core keeps its
first-preset-name retention and enforce ordering. CLI `--preset` is unchanged.

Configuration resolution awaits `configResolved` hooks in preset order, then
the user hook, before final validation and rebuilding rule indexes. Invalid prepared commits or
reloads retain the active configuration.

### 2. Collect configuration and source tokens

Unconditional local `@import` files join the configuration graph with cycle and
duplicate protection; paths rebase from the imported file. Source-scanned CSS
contributes only `@shortcut` and `@safelist`; entry-only directives are stripped
from its output. Source-scanned shortcuts resolve first, so entry/import
shortcuts win name conflicts. Safelists accumulate across both sources.

Explicit `@source` is authoritative. Implicit discovery skips dependencies and
common build output. Extraction preserves escapes and attached literal regions
while splitting tokens. Unquoted HTML class attributes are supported; JSX/TSX
braces remain host expressions. JavaScript, TypeScript, JSX, TSX, and MDX use
file-aware parsing.

### 3. Match tokens and emit CSS

`createGenerator()` is the preferred Core entrypoint. Presets supply the rules
and shortcuts used by its pipeline:

```text
token -> parse -> conditions -> normalize -> match -> generate
```

Rules may run concurrently, but CSS is deterministic. Matched tokens retain input
order; CSS sorts independently by layer, at-rule parent, rule, and configured
order. Width media queries follow other at-rule parents for the mobile-first
cascade. The default internal layers are:

```text
imports -> properties -> preflights -> shortcuts -> primitives -> utilities
```

Native CSS layer output can declare configured and used layers together.
Identical declarations may share a rule, except vendor-prefixed pseudo selectors
that must stay separate. Experimental generation `scope` applies each selector
arm to each generated selector arm; an empty string disables it, an empty arm is
an error, and rule metadata `noScope` bypasses it.

`@teacss/directives` implements `@apply`, `@screen`, `theme()`, and `icon()`.
Applied utilities carry their on-demand theme dependencies into the consuming
stylesheet. In CSS Modules, those preflights remain global while authored
component selectors stay local. Generated `@scope` roots and limits, including
configured mode aliases, remain global in CSS Modules.

### 4. Publish current results and diagnostics

Configuration and generation use snapshots; retained parse contexts stay bound
to their original configuration. Core copies external rule declarations before
variant and postprocessor callbacks can mutate them.

Reloads refresh extraction when sources, extractors, transformers, or configuration
change. Failed reloads retain the last valid generator and watched dependencies
for recovery. Obsolete asynchronous work cannot publish CSS or diagnostics for a
newer configuration. `GenerateOptions.isInputCurrent` lets an adapter reject a
result after external input changes: it returns a synchronous boolean, and a
false result requires the adapter to refresh input before retrying.

Unmatched output is silent by default. `unmatched: "warn" | "error"` reports
near misses for known prefixes; error mode reports the full set before failing.
Diagnostics are published only for the current successful result.

## Presets

Presets are explicitly enabled and own vocabulary, defaults, and merge policy.

### Standard

`@teacss/preset-standard` supplies atomic utilities, theme scales, conditions,
preflight, completion data, and merge footprints.

- **Preflight:** a low-specificity element reset and theme variables. It
  normalizes headings, links, lists, media, tables, rules, and control typography
  while preserving native appearance, focus, disabled state and disclosure.
  `[hidden]` uses `display:none!important`; case-insensitive `until-found` uses
  `display:revert!important` to restore native tag display. Ordinary utilities,
  component CSS and inline styles cannot reveal hidden elements; remove the
  attribute to show them. Discovery depends on the tag and browser. Marker-free
  semantic lists may need `role="list"` for Safari/VoiceOver. Palette and global
  motion remain application concerns.
- **Preflight options:** `"on-demand"` keeps the reset and emits referenced
  variable dependencies; `false` disables both reset and variables, leaving
  hidden-state styling to the application.
- **Roles and modes:** seven role palettes and `data-css-mode` resolve at region roots;
  focused defaults to the region’s neutral palette; global scales remain shared. See [DOM context](#dom-context).
- **Radius naming:** `rd:*` is the utility family; theme radius values, native CSS
  properties, and the separate `corner:*` family keep their own names.
- **Scale defaults:** a configured `DEFAULT` key references the unsuffixed
  variable, such as `p:DEFAULT` → `var(--spacing)`. Named negatives use the same
  variable. With preflight disabled, applications supply these variables.
- **Property ordering:** all accepted forms of a shorthand precede its component
  overrides. This includes place/gap/columns, text families and corner shapes;
  `line-clamp` precedes explicit display/overflow rules. Classes keeps its existing
  full-coverage deletion rules; unrelated conditions and partial physical/logical
  overlaps do not gain class-string ordering semantics.
- **Named animations:** names are decoded and serialized as CSS strings in the
  native shorthand, so keyword-like names still select their keyframes. Numeric
  zero iteration counts are preserved; raw animation values retain native syntax.

**Shadows.** Named `shadow`, `inset-shadow` and `text-shadow` keys select their
global configured layer list. Colors resolve on the styled element, so local
`*-shadow-color` overrides remain independent of parents. Palette selection and
mode changes never switch template geometry. `box-shadow:[…]` replaces the surface.
Explicit variable values such as `shadow:$shadow-card` remain complete raw
values without automatic recoloring. Named keys still require a global definition.
Literal templates work with preflight disabled; applications supply variables
referenced by those templates. On-demand output retains their actual dependencies.

See the [Standard reference](../../packages-presets/preset-standard/README.md)
and [property index](../../skills/teacss/references/properties/index.md) for
accepted names and values.

### DOM context

Primary creates emphasis. Neutral builds the interface. Semantic colors communicate state.

Component guidance uses the seven role scales or existing Official semantic tokens,
with steps chosen by palette purpose. Physical palette choices belong in central
configuration; reusable components keep their color classes and consume the
selected roles without introducing component color tokens. Root attribute changes
can then switch the site together; explicit local selections remain overrides.
The Storybook `standard/bases/theme` page combines configuration, role palettes,
step guidance and live component examples.

Standard provides seven 12-step roles: primary → gray, neutral → sage,
focused → neutral, success → jade, warning → amber, failure → red, general → blue. Use
`bg-color:primary-150 text-color:primary-950` directly. Standard has no built-in
semantic defaults; enable Official or define application semantics with `@custom`.

The role order is primary, neutral, then the states: focused, success, warning,
failure, general. Focused follows the resolved neutral scale at each step when
no focused selection applies, including when `@focused` is omitted. Declaring
`@focused` only enables choices; it does not change this fallback. A configured
`data-css-focused` selection overrides it. Empty, unknown or undeclared selections
return to the region’s neutral palette; `theme.rolePalettes.focused: []` clears
independent choices. Application `@custom` overrides still take precedence in
the base mapping.

Declare selectable physical palettes in the CSS entry:

```css
@presets "standard,official";
@primary "gray,gold,red,blue";
@neutral "sage,slate";
@focused "gray,blue";
@success "jade,green";
@warning "amber,orange";
@failure "red,ruby";
@general "blue,cyan";
@custom { --color-primary-solid: var(--color-primary-900); }
@custom dark { --color-primary-solid: var(--color-primary-950); }
@teacss;
```

Lists add available selections, not defaults. Repeated declarations/imports union
and sort each role's names. Sources must be lowercase kebab-case physical palettes
with all 12 base steps and no direct or transitive role references in any mode.
Programmatic `theme.rolePalettes` has seven optional arrays; later arrays replace
earlier arrays per role, and `[]` clears that role. It is global configuration,
not a scale or a mode field. No DOM scanning is involved.

```html
<html data-css-primary="gray" data-css-neutral="sage" data-css-mode="dark">
  <body>
    <section data-css-primary="red" data-css-mode="light">
      <p>Red / sage / light</p>
      <article data-css-neutral="slate">Gray / slate / dark</article>
    </section>
  </body>
</html>
```

Any of the seven `data-css-<role>` attributes, `data-css-mode`, or configured mode
alias starts a region. Each of its eight dimensions uses the same selection order:
**own attribute → root HTML attribute → configured default**. Intermediate
regions are ignored. Plain descendants inherit until the next region. Empty,
unknown, or undeclared values explicitly select the configured default and block
root fallback. Removing the last marker rejoins the enclosing region. Runtime
attribute changes need no regeneration. `data-css-theme` has no TeaCSS meaning.

`@dark` / `@light` test the final styled target's region; pseudo-elements use their
host. No explicit mode activates neither condition. `defaultMode` names the base
palette; `@os-dark` / `@os-light` remain independent media queries.
`modeSelectors: { dark: ".night", light: ".day" }` adds aliases; explicit mode
attributes win, both aliases select neutral mode, and neither alias is implicit.
Programmatic mode names preserve case, spaces and punctuation; empty names, NUL
and unpaired surrogates are rejected.

Global `@custom` sets scales and colors; `@custom dark` changes colors only.
Whole-theme variants are unsupported. `@custom theme ...` and `theme.themes`
are errors. Palette selection never changes spacing, radii or shadow templates.

**Generation.** Each region gets a complete base → selected-mode variable map;
mode-only missing keys reset to `initial`. Seven independent role binding patches
follow in the same scope/layer, without a mode × palette product. Dependent aliases
are redeclared on the same elements. `defaultMode` overrides are ignored.
`preflightRoot` supplies extra declaration points within their existing region,
with authored specificity; it creates no region and does not replace HTML.
On-demand output follows used variables through default and all selectable source
steps; declaring a palette alone consumes nothing. Disabling preflight removes
public variables and bindings while mode conditions remain available.

Generated CSS uses zero-specificity `@scope` partitions and ordinary selector
invalidation dependencies for each marker/value/alias. Prepared configurations,
forks and live validation use configuration snapshots, without scanning state.

**Relations.** `data-css-group` identifies an ancestor and `data-css-peer` identifies a
preceding sibling. Presence matches anonymous conditions; whitespace-separated
names match named conditions such as `@group-hover/card` or `@peer-checked/field`.
A named marker also matches anonymous conditions. HTML permits `data-css-group` and
`data-css-peer`; JSX should use `data-css-group=""` / `data-css-peer=""`. Relation names reject
ASCII whitespace, empty names, NUL, and unpaired surrogates.

### Official

`@teacss/preset-official` supplies optional structural shortcuts such as `hstack`,
`card`, and `card-header`. It does not enable Standard automatically. Components
provide reusable CSS structure; applications own content, palette, accessible
names, state, and JavaScript behavior.

Filter option visibility uses `data-filter-mode` (`single` / `multiple`). `data-css-mode`
is reserved for Standard's context selection.

Official owns 44 semantic defaults: primary and neutral each have text,
background, background-hover, background-active, foreground, border, border-strong,
solid, solid-hover and solid-foreground. Each status and focused have text, background,
foreground and border. Global background/foreground/border use neutral;
backdrop uses black at 32% opacity. All other defaults reference role steps.
Use `$color-primary-solid` with `$color-primary-solid-foreground` for solid buttons;
`$color-primary` is emphasized text. Applications can override individual semantics
via `@custom`; selecting a role only changes its numbered scale.
`focused` follows the region’s resolved neutral palette by default and represents interaction focus. Use
`outline-color:$color-focused@focus-visible` with an outline style and width;
Standard-only code uses `outline-color:focused-900@focus-visible`.
`@focused "gray,blue";` and `data-css-focused="blue"` select its palette,
independently of primary and neutral. They do not create focus or a new condition.
`focused-border` (500) is decorative; use `focused` (900) for the focus indicator.

Modifiers use descriptive words after `--`, such as `carousel--vertical` and
`sheet--block-start`. Repeated-item compositions use `*-group`; component and
owned-part names stay singular. Direct-owner selectors isolate nested components,
and directional geometry follows the subject's resolved direction. Components
preserve native focus, disabled, form, and disclosure behavior where applicable.
Official uses ordinary display utilities. Standard preflight handles native
`hidden` across all elements; applications provide hiding rules when preflight
is disabled. Modal/Sheet hidden state stops transitions immediately. Install
the complete preset to include its prose rules.

Steps/Timeline/Toolbar direction modifiers carry their direct parts under the same
conditions. Input grid/affix and Swap active/motion conditions compose independently.
Swap preserves native mixed-state priority and omits rotate/scale under reduced motion.
Wrapped Toggle reads its direct input's native disabled state. A direct `field-error`
reads only preceding controls owned by that field or its supported direct wrappers;
nested fields remain independent. Dropdown uses a viewport-capped logical minimum;
Modal footer geometry uses the same spacing scale as its container.

The catalogue covers controls, overlays, forms, navigation, page structure (`site`),
code presentation (`mockup-code`), and prose. `prose`, `prose-hans`, and `prose-hant`
use low-specificity descendant styles; Chinese variants add script-specific
typography and a narrower measure. `data-teacss-article-exclude` exempts embedded
application subtrees.

The [Official reference](../../packages-presets/preset-official/README.md) owns
component-specific markup, modifiers, layout, accessibility, and interaction limits.

### Icons

`@teacss/preset-icons` emits CSS masks or backgrounds without runtime script.
Bundled `brands`, `lucide`, `carbon`, `flagpack`, and `crypto` collections load
on demand; other collections require programmatic `collections` configuration. Tokens use
`icon:<collection>-<icon-name>[?mask|?bg|?auto]`; canonical kebab-case names and
their camelCase spelling resolve.

## Runtime classes

### Shared public runtime

`@teacss/classes` owns `cn`, `recipe`, `omitAttributes` and the types `ClassDict`,
`ClassValue`, `Merger`, `ClassProp`, `RecipeIntrospection`, `Reciper`, `VariantProps`.
`teacss` directly re-exports the same function objects and types, plus Standard
constants. `Merger` and `Reciper` describe callable interfaces; neither configures
an engine. Presets provide CSS generation and private build-time merge policy.
Classes has fixed Standard + Icons semantics, with no external merge hooks,
conflict tables, overlap modes, or injected recipe merger.

### `cn`: joining and conflict resolution

```ts
import { cn } from "teacss";

cn("p:4 d:flex", "p:8"); // "d:flex p:8"
cn("p:4", "p:invalid"); // "p:invalid"
```

Class values include strings, nested arrays, truthy own enumerable dictionary
keys, numbers, bigints, and falsy branches. Ordinary zero values are ignored;
tagged-template interpolation preserves `0` and `0n`. Arrays snapshot own length
and indices, ignore inherited slots, and preserve getter receiver/read order.
Templates retain cooked/raw fallback and exact concatenation. User exceptions
propagate unchanged; invalid array lengths produce `[TeaCSS classes]` TypeErrors.

The [merge engine](../../packages-engine/classes/src/merge.ts) processes:

```text
string-argument cache -> input normalization -> result cache
-> group expansion / token parsing -> descriptor cache -> ordered-condition groups
-> four sequence finalizers -> forward / backward deletion scans -> survivor string
```

Survivors retain expanded raw occurrence order. The engine does not validate
CSS values, split partially surviving tokens, or generate replacement tokens.

#### Coverage rules

Only identical ordered condition sequences compete after ASCII case folding of
language-tag payloads in `lang-` / `!lang-` conditions. Unknown declarations
merge by prefix; bare names occupy a separate keyword namespace. Known Standard
prefixes use fixed directional deletion rules:

| Situation | Result |
| --- | --- |
| Equal importance, later footprint covers the earlier one | Drop the earlier token. |
| Equal importance, partial overlap | Keep both unless a fixed composite rule applies. |
| Different importance | Drop the ordinary token only when covered, with explicit native-property composition exceptions. |
| Disjoint footprints or different ordered conditions | Keep both. |

`cn("p-x:2", "p:4")` returns `"p:4"`; the reverse order keeps both.
`cn("p:2", "p-x:4!")` retains the broad token. Coverage remains pairwise:
several narrow tokens do not jointly delete a broad one. Physical `x/y` and
logical `a/c` axes remain distinct because classes has no element direction or
writing-mode context. These rules describe authored override intent, independently
of Core's generated CSS order.

Condition order and repetitions remain significant. Language-tag case is the
only normalization: `cn("p:1@lang-ZH", "p:2@lang-zh")` returns `"p:2@lang-zh"`.
Case folding covers the complete tag:
`cn("p:1@lang-zh-CN", "p:2@lang-zh-cn")` returns `"p:2@lang-zh-cn"`.
`@lang-zh`, `@lang-zh-CN`, and `@lang-zh-Hans` remain separate merge identities.
Raw surviving tokens retain their authored spelling; malformed survivors may
still emit no CSS. Other condition case, reordered-condition
equivalence, and positive / negative inference remain unchanged.

#### Fixed policy and sequence rules

[Standard's private policy](../../packages-presets/preset-standard/src/merge-policy.ts)
contains footprints, prefix-shaped groups, and finite composite pair decisions.
The [compiler](../../scripts/lib/merge-policy.ts) enumerates every descriptor and
importance pair, proves the E/I representation, and deduplicates deletion rows.
E records later-to-earlier deletion at equal importance; I records important-to-
ordinary deletion in either order. Self edges are implicit. The generated classes
data contains no resolver callbacks, atom Sets, or preset factory imports.
Isolated descriptors with only self edges and no finalizer use the equivalent
unknown-prefix path. Full enumeration remains in the authoring oracle; the
manifest records full and runtime counts separately. Relative adjacency patterns
are restored once on module load, with no pair computation during merging.
`bun run gen:merge --check` checks deterministic data and its input/hash manifest.

Filter, backdrop-filter, scrollbar-color, and shadow have sequence finalizers.
Within each ordered-condition group and family, let c be the last important
component and b the last important whole-property token before c. If c exists,
remove all ordinary whole-property tokens in that family. If b exists, also
remove all family occurrences at or before b. Other families use pair rules.
Finalizer-deleted occurrences leave pair analysis; pair-deleted occurrences
continue contributing their deletion edges. Both scans query before registering
an occurrence and keep blocked states separate from expanded adjacency rows.

Bare utility names carry no Standard footprints. Role/mode selection belongs
to DOM attributes. All `icon:value` declarations merge by the `icon` prefix,
without validating value shape or icon existence. Under identical ordered
conditions, the last icon of equal importance wins; an important icon wins over
ordinary icons. `cn("icon:bad icon:other icon:bad")` returns `"icon:bad"`.
Bare `icon` uses a separate keyword identity. Application shortcuts and custom
rule prefixes do not acquire cross-prefix knowledge. Invalid winners are not
replaced by an earlier value that happens to generate valid CSS.

#### Bounded caches and composition

Private FIFO caches retain at most 64 string argument tuples / 64 KiB, 1,500
normalized input results / 1 MiB, and 4,096 token descriptors / 512 KiB. Payload
counts use UTF-16 bytes, including held dynamic strings; these are not exact
heap limits. Oversize entries bypass caches. Only 1–4 primitive string arguments
use the tuple trie; arrays, objects, and templates still perform their reads on
every call. Cache settings are not public API.

Shared scratch contains only numeric deletion and epoch buffers, retaining
capacity for at most 4,096 occurrences and 256 KiB of numeric data. Each scan
keeps its input, token, and result references in local variables. Larger and
reentrant calls use temporary numeric space. Epoch rollover clears stamps.

Keep original fragments for one final merge:

```ts
cn("filter:none!", "brightness:50", "blur:2!");
// "brightness:50 blur:2!"
cn(cn("filter:none!", "brightness:50"), "blur:2!");
// "blur:2!"
```

The intermediate string loses a component that a later token makes relevant
again. Survivor strings are not lossless state for arbitrary later composition.

### `recipe`: component variants

Both public entries use the same fixed `cn` and recipe registry. The registry
belongs to the actual loaded classes module, so two facade copies sharing that
module can extend each other's recipes; two physical classes copies cannot.
Copying a function's `.config` does not grant extension identity.

| Concern | Contract |
| --- | --- |
| Default styles and anatomy | String `defaults` supplies one element's base styles; a non-empty object supplies named elements' base styles. `root` has no special meaning. |
| Conditional styles | `variants` supplies styles for selected conditions; multi-element variants target named elements. A compound supplies a `className` target map or broadcasts one string `className` through `classKeys`. |
| Initial conditions | `defaultVariants` selects the initial variant conditions, used when callers omit a selection. |
| Caller classes | A single-element call accepts caller `className`; multi-element calls return named resolvers, each accepting its own caller classes. |
| Selection | Resolver-local selections do not mutate siblings or future calls. Boolean variants use declared `"true"` / `"false"`; `null` disables a selection, omission uses its applicable default or captured selection. |
| Extension | Children inherit mode, `defaults`, variants, `defaultVariants`, compounds, and named classes; they cannot switch single-/multi-element mode. Children may omit `defaults`. |

Recipes retain original base, variant, and compound fragments through extension.
Each resolved element merges once. Safe static fragments can retain parsed token
metadata, never pre-merged output. Groups, literals, quotes, escapes, and comment
openers cause a whole-slot fallback to the shared input/parser path. A caller
array becoming the first parameter also keeps the original template dispatcher,
including own `.raw` reads. Definition snapshots and `.config` stay unchanged.
Recipe libraries peer-depend on and externalize `@teacss/classes` to share the
registry. Responsive behavior uses static suffix conditions rather than objects.

A deep-frozen, non-enumerable, non-writable, non-configurable `config` exposes
anatomy, choices, initial selections, and compound count. `VariantProps` extracts selections;
`ClassProp` adds caller classes. `omitAttributes` removes owned HTML attributes
case-insensitively without mutating input. See the
[Classes reference](../../packages-engine/classes/README.md) and
[fixed-engine migration guide](../guides/upgrading-classes-fixed-engine.md).

## Integrations and tooling

### Build adapters

Adapters share the CSS entry, runtime, generator, and directive semantics.
Standard enables the `:css:` transformer by default, but host support differs:

| Adapter | Source rewriting with `:css:` | Build/watch ownership |
| --- | --- | --- |
| Vite / Astro | Rewrites supported loaded markup to a generated `css-*` class. | Host build and watch lifecycle. |
| Rsbuild | Unsupported. | Host build and watch lifecycle. |
| PostCSS | Unsupported. | Its runner triggers rebuilding. |
| Bun Build | Unsupported. | `pluginTeacss()` is a single-build plugin; explicit watching uses `watchTeacssBuild()`. |
| CLI | Transforms scanned input; persists it only with `--rewrite`. | Own watch session. |

Watch sessions retain the last valid state and clean up removed dependencies.
Rsbuild's `contents` option replaces scanning, including an explicit empty array.
It follows rebased source/import configuration and preserves native `:dir()` in
its default CSS processing; custom host options must preserve that exclusion.
See the [Rsbuild reference](../../packages-integrations/rsbuild/README.md) for
source ownership, import-only `@apply`, and optimization details.

### CLI

Without a CSS entry selecting vocabulary, pass `--preset standard`. `--check`
reports the resolved entry, presets, sources, rules, and shortcuts without CSS
generation. An empty source-transform result stays empty during extraction and
is written back only when rewriting is enabled.

### Editor intelligence

Completion flows through autocomplete, the language service, the stdio language
server, and VS Code. Features include hover, semantic tokens, color previews,
references, class normalization, unmatched-token fixes, and project status.
They use the nearest active entry and its source graph. Values in the seven role attributes,
`data-css-mode`, `data-css-group`, `data-css-peer`, and `lang` are excluded from utility
completion, hover, highlighting, and references, including literal JSX and Vue
bindings. Class language suffixes remain eligible; declaration completion
preserves their original spelling. Attribute-name and language-list completion is not provided. Role attributes complete configured selections; role directives complete physical
palettes. Invalid lists, removed syntax and invalid sources produce errors.

The extension activates only in trusted workspaces because configuration may run
local code. Its VSIX bundles Jiti's static transformer entry so local JavaScript
and TypeScript presets work without a workspace-installed transformer asset.
Reference aliases compare complete selector atoms; longer names and class-shaped
attribute text are not occurrences of the subject token.

## Quality gate

`bun run verify` is the local and release gate. It checks dependency policy, lint,
TypeScript, dependency-ordered builds, recipe declarations, release preparation,
package tarballs, examples, and tests. The test gate also checks generated
vocabulary, syntax segments, Skill indexes, and demo classes;
`bun run check:generated` is the focused generated-content entrypoint.

Public packages build a `dist`; packed manifests contain resolved workspace
ranges and correct executable modes. `bun run docs:build` and the
[browser fixtures](../guides/maintaining.md#verification) are separate checks.
Passing the local gate does not establish rendered CSS or interaction behavior.
