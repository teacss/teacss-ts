---
source-proposal: v00-teacss
status: draft
---

# Spec: Bare names belong to shortcuts

The naming policy is approved. Official's filter state already uses
`data-filter-mode`. The remaining utility spellings, Standard context attributes,
and Core/API changes proposed here are not implemented. The
[current contract](../proposals/v00-teacss.md) remains the authority for shipped
behavior.

## Objective and decisions

Make a class token's shape explain its role:

- Ordinary utilities use `property:value`, including explicit activation.
- A bare generated token is owned by a registered shortcut.
- DOM context such as theme, mode, group, and peer uses attributes.

Use one pre-1.0 breaking migration for the remaining changes, without built-in
aliases or a compatibility flag. Standard continues to register no shortcuts.
Official shortcuts and the `css-*` shortcuts created by compile-class retain
shortcut ownership. Official's implemented filter attribute reserves `data-mode`
for Standard, as described in section 6.

The scope is naming, ownership enforcement, nearest-theme and nearest-mode
resolution in section 2, the group/peer matching change in section 3, and the
necessary consumer migration. It does not add utility deactivation values,
conditional theme activation, a new Classes coverage algorithm, or automatic
source rewriting for applications.

## 1. Utility migrations

| Current spelling | Replacement | Accepted values |
| --- | --- | --- |
| `divide-x`, `divide-y` | `divide-x-width:1`, `divide-y-width:1` | Existing width grammar, unchanged. |
| `space-x-reverse`, `space-y-reverse`, `space-a-reverse`, `space-c-reverse` | `space-x-reverse:on`, `space-y-reverse:on`, `space-a-reverse:on`, `space-c-reverse:on` | Exactly `on`. |
| `mask-g-linear`, `mask-g-radial`, `mask-g-conic` | `mask-g-linear:on`, `mask-g-radial:on`, `mask-g-conic:on` | Exactly `on`. |
| `theme-<name>` | `data-theme="<name>"` on the element | A declared theme name; see section 2. |

For the first three rows, preserve `!` and the ordered suffix condition sequence
when translating a token. For example:

```text
divide-y!@hover          -> divide-y-width:1!@hover
space-a-reverse@md       -> space-a-reverse:on@md
mask-g-linear!@hover     -> mask-g-linear:on!@hover
```

The activation prefixes accept no `off`, `0`, `1`, `true`, `false`, CSS-wide
keyword, variable, or arbitrary-value fallback. These would introduce new state
semantics. Unlisted values remain unmatched by generation.

### Preserve the existing effects

- **Divide:** reuse the existing width rules. Declarations, variable registrations,
  non-last-child targeting, layer placement, and importance stay equivalent for
  each translated token. CSS ordering follows the canonical width rules.
- **Reverse spacing:** retain each axis's reverse variable and its non-inheriting
  registration. Conditions attach to the container. The reverse token and its
  size token remain separate merge contributions; preserve their CSS sort order.
  `space-x:reverse` remains a potential named spacing value, not a reverse switch.
- **Additive masks:** keep fixed linear/radial/conic layer order, neutral fallback
  layers, default `mask-composite:intersect`, and family-specific inputs. Multiple
  activators coexist. `mask-g:linear` and its peers still select a single source;
  they are not aliases for the additive forms.

Divider aliases cannot preserve every conflicting class list's cascade. Today,
`divide-x divide-x-width:2` emits the bare rule last and produces 1px; after
translation, `divide-x-width:1 divide-x-width:2` produces 2px. Class-string order
does not fix this in raw markup. Shortcut and `@apply` bodies instead keep
authored order among declarations from the same canonical width rule:
`divide-x-width:1 divide-x-width:2` ends in 2px, while the reverse ends in 1px.
Select the intended width explicitly in each consumer; preserving this
example's old appearance means keeping only `divide-x-width:1`. Class merging
and CSS cascade are separate contracts; section 5 covers `cn`.

## 2. Theme and mode are DOM context

### Named themes

Replace theme classes with one exact-value attribute:

```html
<section data-theme="ocean" class="p:4">
  <p class="text-color:$color-foreground">Content</p>
</section>
```

Keep `@custom theme <name>` and `theme.themes`. CSS entry names still follow
`[a-z][a-z0-9]*(?:-[a-z0-9]+)*`, with `dark` and `light` reserved. Programmatic
`theme.themes` keys retain their literal names; do not apply the entry grammar
or group/peer's whitespace restriction to them. A value containing spaces is
one exact theme name, not a list. Reserve the empty string for a neutral theme
boundary: reject an empty programmatic theme key with `TypeError` at the
validation points in section 3. Do not trim nonempty names.

Resolve theme from the styled element itself, then its ancestors, stopping at
the nearest `[data-theme]`. A declared name selects exactly that theme for the
element and descendants until another theme boundary. Inner themes replace the
outer theme as a whole; missing values fall back to the global configuration
under the current mode, not to any outer named theme.

```html
<div data-theme="ocean" data-mode="dark">
  <section data-theme="forest">
    <p>Forest theme, dark mode</p>
    <aside data-mode="light">Forest theme, light mode</aside>
  </section>
</div>
```

Theme and mode resolve independently by their respective marker rules. A theme
boundary does not itself reset mode, and a mode boundary does not reset theme.
In this example, no ocean overrides remain active inside forest, even for keys
forest does not define. Removing `data-theme="forest"` selects ocean again.

An empty or undeclared `data-theme` value is also a boundary: select no named
theme and restore global values under the current mode. Absence of the attribute
instead inherits the nearest outer theme; with no theme marker anywhere, use
global values under the current mode. Repeated themes such as ocean → forest →
ocean select each local theme independently of configuration or CSS output order.
These rules apply to Standard-managed theme variables; they add no `@theme-*`
condition vocabulary and do not scope arbitrary application-authored selectors.

Preflight activates themes through exact selectors such as `[data-theme="ocean"]`
and implements the complete variable resets described below. Keep zero-specificity
wrapping, dependency rebinding, variable prefix handling, and on-demand closure.
Attributes do not force all variables into on-demand output; referenced utilities
still determine the closure. `preflight: false` still disables theme variables.

Remove the `theme-*` placeholder rule, its `--T-theme` indicator, the Classes
theme conflict family, and configuration-generated theme class completion.
Keep the `--T-theme-*` and `--T-theme-active-*` internal binding machinery, updated
to prevent bindings from a previous theme surviving a new theme boundary.
Serialize their names as CSS identifiers, separately from DOM attribute strings.
Prefix rewriting and on-demand dependency collection must preserve the same
logical variable name in declarations and `var()` references. Decode serialized
identifiers once; never decode an already-decoded name again. Literal backslashes
and text resembling CSS escapes must survive this entire path.

Keep `@custom` diagnostics. Attribute completion is outside this change;
unknown attribute values select no declared theme and receive no class-token
matched/unmatched diagnostic.

A theme attribute holds one name, not a list; old markup with multiple theme
classes must choose one value. Components choose it through props or state.
`cn`, recipe class fragments, safelists, shortcuts, `@apply`, and `:css:` cannot
set DOM attributes. Migrate those uses to markup or component props.
No `theme:<name>` utility is added.

Only an undecorated marker such as `theme-ocean` maps directly to the attribute.
`theme-ocean!` and `theme-ocean@hover` currently emit only the indicator; their
spellings do not match the plain theme preflight scope. Do not translate them
into unconditional attributes or promise conditional activation. If switching
was intended, express it explicitly through component state and attribute updates.

### Modes

Mode attributes become the canonical markers:

| Current default | New default |
| --- | --- |
| `.dark` | `[data-mode="dark"]` |
| `.light` | `[data-mode="light"]` |
| `.<configured-mode>` | `[data-mode="<configured-mode>"]` |

#### Select the nearest mode

A mode attribute holds one exact name. Programmatic names such as `high:contrast`
and `space mode` retain their literal identity, without list semantics or the
entry theme-name grammar. Old elements carrying multiple mode classes must
choose one value.

`dark` and `light` are always recognized, even without palette overrides.
Recognize `defaultMode` and the union of global and named-theme `modes` keys as
well; a mode declared only by another theme still forms a valid boundary.
Its available overrides come from global configuration and the selected theme.
Reserve the empty string for a neutral boundary: reject empty global/theme-local
mode keys and an empty `defaultMode` with `TypeError` at the validation points
in section 3.
Do not trim names; a nonempty whitespace-containing name retains its identity.

Resolve mode from the styled element itself, then its ancestors, stopping at
the nearest marker. That marker governs the element and its descendants until
another marker starts a new scope. The same decision controls `@dark` / `@light`
and Standard's mode-dependent theme variables. An inner mode blocks outer mode
matching even when it has no competing utility declaration.

```html
<div data-mode="dark">
  <section data-mode="light" class="opacity:80@dark opacity:100@light">
    <span data-mode="dark" class="opacity:80@dark">Dark again</span>
  </section>
</div>
```

The section matches only `@light`; the span matches only `@dark`. This includes
the marker element itself. For child/sibling-targeting utilities, evaluate mode
on the final styled element, even when the utility class is on an outer element.
Pseudo-elements use their originating element's mode. Outer-mode selectors must
not cross a nearer boundary; CSS source order or `!important` cannot reactivate
an ineligible mode rule. Preserve ordered non-mode conditions; `@dark@light`
cannot match a single target. Repeating the same mode condition is idempotent;
normalize its scope requirement instead of nesting relative scopes. Moving a
mode condition around a target/media/state condition does not change which
element supplies the effective mode.

Every `[data-mode]` is a boundary, including an empty or unknown value. Such a
value matches neither `@dark` nor `@light` and restores the selected theme's
base palette. Removing the attribute re-evaluates any aliases on that element;
inherit the nearest outer mode only when no boundary remains there. With no
marker anywhere, retain the existing unmarked behavior: base variables apply,
and neither explicit mode condition is active.

Keep the condition spellings. A custom mode still does not create an `@<mode>`
condition. `@os-dark` / `@os-light` remain independent OS media queries, including
inside an explicit DOM mode. Negated `@!dark` / `@!light` remain unsupported;
do not accidentally generate an invalid negated scope at-rule.

#### Custom selectors identify additional mode roots

`modeSelectors.dark/light` become optional aliases for mode markers, rather than
replacing canonical attributes. Every element matched by a configured selector
is a mode root and follows the same nearest-boundary rule. There is no implicit
`.dark` / `.light` fallback; application class selectors work when configured.

On an element with `data-mode`, its literal value takes precedence over aliases.
Without the attribute, exactly one matching alias selects its mode. If both dark
and light aliases match, the element forms a boundary with no selected mode:
neither condition matches and base theme variables apply. Resolve this ambiguity
independently of selector specificity or output order. Selector lists and complex
selectors retain their element-matching meaning; for example, `.night *` marks
every matched descendant as a new dark root.

### Resolve variables from both contexts

Resolve the nearest theme and mode separately. For that pair, compute each
Standard-managed theme variable in this order:

```text
global base → global mode overrides
→ selected theme base → selected theme's selected-mode overrides
```

Later explicit definitions win; outer named themes do not participate. Omit
theme stages when none is selected and mode overrides when no non-default mode
is selected. Partial themes remain valid configuration; complete their values
from the global base/current mode. Keep theme above, on, and below mode roots
equivalent when the effective pair and application-variable context are the same.

At each theme boundary, establish the complete effective mapping of variables
managed by Standard's theme preflight. This includes palette, semantic colors,
spacing, radius, typography, and other emitted theme scales, global
`preflightBase` entries, and internal bindings. A radius-only inner theme must
restore global/current-mode colors instead of retaining an outer theme's palette.
At each mode boundary, rebuild mode-dependent values and aliases for the selected
theme; preserve its non-mode scales.

Determine managed keys from the union of configured base, themes, and modes.
A key defined only by another theme or mode must be made invalid with `initial`
when absent from the effective mapping, so consumer `var()` fallbacks work.
Omitting that key or using `unset` would incorrectly inherit its outer value.
Clear or rebind inactive internal theme/mode slots as well: switching mode later
must not reactivate a theme that was replaced at an earlier boundary.

The configured `defaultMode` names the base palette. An explicit default-mode
marker restores that palette with the selected theme; emit its reset even when
there is no corresponding `modes` entry. As today, `modes[defaultMode]` does not
override the base, at either global or named-theme level. Non-default modes use
their declared overrides.

Re-evaluate dependent aliases against the selected pair, including aliases whose
definitions are global, preserving local application-variable references.
Do not carry forward computed values from a replaced theme or mode. Application
custom properties outside the managed set and normal CSS inheritance remain
intact: a `color` set on an outer ancestor can still inherit unless the inner
element sets its own color. Emit no blanket CSS reset at either kind of boundary.

Full and on-demand preflight must produce the same computed values for referenced
variables. Include reset and rebinding dependencies across all configured pairs
in the on-demand closure, without requiring source extraction to discover every
attribute value. With `preflight: false`, emit no theme variables; nearest-mode
condition matching still applies. Any scoped-selector implementation must preserve layer/importance
ordering and zero specificity for theme preflights. A mode guard contributes
one attribute's specificity (`0,1,0`), including when custom aliases identify
its roots; an alias's selector specificity does not increase utility weight.

## 3. Relationship markers use attributes

Keep the complete condition vocabulary and relation direction. Use these marker
selectors; named groups and peers also match their respective unnamed conditions:

| Old class | New markup | Selector used by conditions |
| --- | --- | --- |
| `group` | `data-group` | `[data-group]` |
| `group/card` | `data-group="card"` | `[data-group~="card"]` |
| `peer` | `data-peer` | `[data-peer]` |
| `peer/field` | `data-peer="field"` | `[data-peer~="field"]` |

Unnamed markers use presence semantics. In HTML, prefer the concise `data-group`
and `data-peer` forms: an omitted value is the empty string, so they are equivalent
to `data-group=""` and `data-peer=""` ([HTML syntax](https://html.spec.whatwg.org/multipage/syntax.html#attributes-2)).
These remain string-valued data attributes, not HTML boolean attributes.

In React JSX/TSX, write explicit empty strings. JSX shorthand supplies `true`,
which React serializes as `"true"` for data attributes; that would also enable
the named `/true` condition. Use `enabled ? "" : undefined` to toggle an anonymous
marker; `false` serializes as `"false"` and does not remove its presence.

```html
<div data-group>Anonymous group</div>
<input type="checkbox" data-peer />
```

```tsx
<div data-group="">Anonymous group</div>
<input type="checkbox" data-peer="" />
```

Named attributes hold a list separated by ASCII whitespace. Multiple names can
be active on one element.

Group and peer each use one attribute: `data-group` and `data-peer`. Presence
matches their unnamed `@group-*` or `@peer-*` conditions regardless of the value;
an empty value enables only unnamed conditions. Each name in a nonempty value
additionally enables the corresponding `@group-*/<name>` or `@peer-*/<name>`
conditions. For example, `data-group="card panel"` matches unnamed group
conditions and conditions for both `card` and `panel`; `data-peer="field choice"`
does the same for peer conditions and the names `field` and `choice`.

```html
<div data-group="card panel">
  <span class="opacity:80@group-hover opacity:100@group-hover/card">Label</span>
</div>
<input type="checkbox" data-peer="field" />
<span class="d:none d:block@peer-checked">Any peer checked</span>
<span class="d:none d:block@peer-checked/field">Selected</span>
```

Both group conditions above respond to the ancestor's hover state, and both peer
spans respond to the checkbox. This deliberately broadens the old named-only
behavior: migrating `group/card` to `data-group="card"` or `peer/field` to
`data-peer="field"` also makes it visible to its unnamed conditions. Migrate
unnamed conditions that relied on isolation to explicit names. There are no
separate anonymous-marker attributes or compatibility aliases.

Group conditions keep descendant matching; peer conditions keep the
subsequent-sibling `~` relation. Do not introduce nearest-group ownership or
change nesting behavior.

Names remain case-sensitive, nonempty suffix-parser names without ASCII
whitespace. Preserve supported punctuation and Unicode; do not impose a new
kebab-case grammar. Empty named suffixes and names containing NUL or characters
that cannot round-trip through a CSS attribute selector remain unresolved.

Serialize literal attribute values as quoted CSS strings. Escape quotes,
backslashes, and control characters; never interpolate them as selectors or
trust an input that already looks quoted. Apply the same serialization rule to
theme and mode values. Reject NUL and unpaired surrogate code units in
programmatic theme/mode keys and `defaultMode` at configuration resolution with
`TypeError` identifying the invalid name; unresolved relationship conditions
emit no selector.
Never replace those characters with U+FFFD and thereby collide with a different
literal name. Validate effective keys, including modes inside named themes,
after all configuration hooks and when committing a prepared configuration.
Check again before generating theme CSS so supported live mutations cannot
bypass validation. Invalid reloads or commits retain the last valid configuration;
an invalid direct mutation makes the next generation that consumes those names
fail without returning CSS.

For relationship markers, preserve selector specificity: one class selector
becomes one attribute selector, with existing `:where()` / `:is()` placement
unchanged. Mode scoping follows section 2.

## 4. Enforce ownership at rule resolution

### Input and output boundaries

Keep the shared parser and its `keyword` flag vocabulary-neutral. Parsing a bare
string is legal; resolving it as an ordinary rule is not. Arbitrary application
CSS classes and output selectors are outside the utility naming contract.

For ownership, a declaration means `parseClassToken(input).keyword === false`:
a top-level colon in the declaration body. Colons inside literal regions or
conditions do not count; `[x:y]` and `bare@x:y` remain keywords. This check adds
no property/value validation: `:red`, `p:`, and `p:!` retain their existing
declaration classification, while existing rules decide whether they generate.

Programmatic shortcut names remain syntax-neutral: bare names require shortcut
ownership, but shortcuts are not newly forbidden from containing a colon.
The existing bare-name grammar for CSS `@shortcut` declarations stays unchanged.

The generator must distinguish shortcut expansion from ordinary rule dispatch:

1. A bare public candidate must resolve through registered static or dynamic
   `shortcuts`. No ordinary rule handler may generate it.
2. An ordinary rule's original utility input and effective matching token must
   both have declaration shape under that classification. For leaves
   created by a registered shortcut expansion, complete the original leaf with
   its inherited prefix before this check. Record public input and its shape
   before hooks; enforce the check at ordinary-rule dispatch, not before
   shortcut lookup. `!` and conditions do not supply a missing delimiter.
3. Preprocessors or custom variants cannot turn an unregistered bare public
   candidate into a declaration and bypass ownership. Preserve original input
   identity across those hooks, aliasing, and asynchronous work.
4. Shortcut string leaves resolve to declarations or nested shortcuts. Track
   actual expansion provenance inside the engine; caller-supplied `internal`
   or `shortcutPrefix` arguments do not establish it. A stripped matcher argument
   is not a separate public token. Inline CSS shortcut bodies remain valid.
   The outer bare shortcut name must not invalidate its leaves.
5. `internal: true`, layer metadata, raw CSS results, and asynchronous handlers
   provide no bare-rule exemption. Nested shortcuts retain recursion limits.

Preserve hook/variant rewrites that resolve to registered shortcuts. For example,
preprocessing `alias` to a registered `chip` or `chip:base` shortcut may generate
its declaration leaves; rewriting it only to an ordinary `tone:red` rule must
not. Conditional shortcuts such as `chip@hover` still resolve after condition
processing. An original keyword prevents ordinary dispatch, not this shortcut
resolution path.

For example, preserve this prefixed rule and shortcut configuration:

```ts
const config = {
  rules: [["red", { color: "red" }, { prefix: "color:" }]],
  shortcuts: [["swatch", "red", { prefix: "color:" }]],
};
```

Both `color:red` and `color:swatch` generate CSS. The latter's real expansion
completes its leaf `red` to `color:red`; its rule handler may receive the stripped
`red` argument. Direct public `red` remains unmatched. Calling
`parseUtil("red", ctx, true, "color:")` independently must not dispatch the rule;
those arguments alone do not prove shortcut expansion.

Apply the same boundary to public `expandConfiguredExpansions` and
`stringifyShortcuts` calls. Expansion provenance must bind the context's
registered configuration, each unchanged leaf, and its matched prefix; entering
a helper or supplying prefix metadata is insufficient. External expansion lists,
handmade arrays, and inserted or replaced leaves cannot grant prefix completion
to bare ordinary inputs. Preserve legitimate `expandShortcut` followed by
`stringifyShortcuts`, and public helper calls with fully qualified declarations.

Validate effective static rule names when building or refreshing rule indexes,
including after configuration hooks and supported mutation paths. A bare effective
name fails with `TypeError`; its message identifies the token and instructs the
author to use `shortcuts` or a declaration name. Failed reloads retain the last
valid configuration.

Do not attempt to prove every regex language safe. Dynamic rules may remain
registered, but bare ordinary inputs are rejected before their handlers run;
their declaration inputs continue to work. Unregistered bare source strings stay
unmatched under existing diagnostic filtering, avoiding warnings for arbitrary
application class names. Preserve dynamic shortcut decline semantics: returning
`undefined` allows subsequent shortcuts and, for declaration inputs, ordinary
rules to match. An empty string also declines. A selected result that yields
no string or inline leaves (such as `[]`, `[""]`, or whitespace-only text) stops
shortcut lookup but still permits ordinary declaration-rule dispatch. Once a
body produces leaves, unresolved leaves follow existing unresolved-shortcut
behavior without ordinary-rule fallback.
For example, a declining dynamic shortcut for `tone:red` must still allow its
ordinary `tone:red` rule; a selected body containing only `missing` must not.

`parseToken(input, alias)` validates the input, not the output alias. The `"-"`
alias used by autocomplete and `@apply` must keep working. An alias changes where
CSS is emitted; it cannot make a bare input into a valid utility. Native CSS,
preflights, `scope`, and caller-authored selectors are not shortcut registries.

### Rule-author helpers

- Remove `makeShorthandRules` and its `ShorthandRuleNames`, `ShorthandRuleValue`,
  and `ShorthandRuleOptions` exports. Do not silently turn it into a shortcut builder.
- Remove `false` from `StaticRulePrefix` / `StaticRuleNames` and remove
  `StaticRuleOptions.bareExclude`. Reject JavaScript calls using the removed
  option/forms with `TypeError`, as well as empty enum values that produce bare names.
- Apply the same checks through `makeGlobalRules`. Keep ordinary declaration
  enums, CSS-wide values, value maps, and escape hatches unchanged.
- Use existing `Rule` and `Shortcut` APIs; add no replacement helper or dependency.

For example, a custom author can choose an explicit declaration or a composition:

```ts
import type { Rule, Shortcut } from "@teacss/core";

const rules: Rule[] = [
  ["demo-outline:default", { outline: "1px solid currentColor" }],
];
const shortcuts: Shortcut[] = [
  ["demo-focus", "outline-width:1 outline-style:solid outline-color:current"],
];
```

These are application-defined examples, not additions to Standard vocabulary.
Changing a rule into a shortcut can change layer precedence; authors must choose
its layer deliberately and verify the resulting cascade.

## 5. Classes contract

Move the three utility families' metadata from bare-keyword classification to the
new declaration prefixes. Preserve atoms, pair precedence, composite image rules,
importance, and ordered conditions. Remove retired names from both the keyword
table and secondary classifiers such as `imageInfo`; remove the theme-name
matcher as well. Attributes are owned by component props, not Classes.

`cn` remains shape-based and does not validate generation values. The `on`-only
restriction is enforced by the generator; an unsupported value may still win a
merge. Unknown former class names are ordinary unknown inputs, not automatically
translated or removed. No general merger or recipe API changes are required.

Required outputs for valid new tokens:

```ts
cn("divide-x-width:1", "divide-x-width:2"); // "divide-x-width:2"
cn("space-x:4", "space-x-reverse:on"); // "space-x:4 space-x-reverse:on"
cn("space-x-reverse:on", "space-x:4"); // "space-x-reverse:on space-x:4"
cn("mask-g-linear:on", "mask-g-radial:on"); // "mask-g-linear:on mask-g-radial:on"
cn("mask-g-linear:on", "mask-image:none"); // "mask-image:none"
cn("mask-image:none", "mask-g-linear:on", "mask-g-radial:on");
// "mask-g-linear:on mask-g-radial:on"
cn("mask-g-linear:on", "mask-g:radial"); // "mask-g:radial"
```

For the three utility renames, translating a valid old sequence and then merging
must equal translating its previous merged result. Include permutations with
`!`, distinct condition sequences, same-axis divider alias/width conflicts,
independent x/y divider axes, raw mask sources, and independent mask inputs.
Theme selection moves out of this equivalence test because it is now an
attribute, not a class-string operation.

Verify retired inputs are ordinary unknown names with built-in presets alone:

```ts
cn("divide-x", "divide-x-width:2"); // "divide-x divide-x-width:2"
cn("space-x-reverse", "space-x:4"); // "space-x-reverse space-x:4"
cn("mask-g-linear", "mask-image:none"); // "mask-g-linear mask-image:none"
cn("theme-ocean", "theme-forest"); // "theme-ocean theme-forest"
```

## 6. Migration scope and release boundary

Ship the remaining changes together in the next explicitly breaking pre-1.0
release; keep their documentation and runtime aligned across published packages.
Official's filter attribute rename is already implemented independently.
No version bump or publication occurs as part of writing this spec.

| Owner | Implementation and consumer changes |
| --- | --- |
| `packages-engine/core/` | Rule indexing/dispatch, original-input ownership, shortcut paths, and generator fixtures. |
| `packages-engine/rule-helpers/` | Builders, public types/exports, JavaScript validation, tests, and README. |
| `packages-presets/preset-standard/` | Rules, merge plugin, theme preflight with complete theme/mode resets, nearest-mode condition scopes and aliases, relationship selectors, options/docs, and browser fixtures. |
| `packages-engine/config/` | Remove theme class completion; preserve theme declarations and diagnostics. |
| Autocomplete, language service, directives, adapters | Exercise the shared naming boundary, alias paths, `@apply`, source rewriting, and configuration reloads. |
| Official, examples, stories, `.storybook/`, tests | Translate utility bodies and markup, theme props, selectors, DOM queries, `classList` mutations, and the theme toolbar decorator. |
| Vocabulary and published `skills/` | Update authored vocabulary and examples, then regenerate derived tables/property references. |

Inventory `theme-*`, mode classes, and relation markers in JavaScript as well as
markup. Replace class-based theme switching with attribute updates, and migrate
components that previously selected themes through recipe variants. Application
CSS selecting retired classes needs the same migration; do not blindly replace
unrelated external class names or CSS property names.

Audit theme/mode consumers for the deliberate behavior changes: self-inclusive
nearest-theme selection and nearest-mode matching, complete theme/default-mode
resets, target-element mode selection, and custom selectors becoming aliases
with a fixed condition weight. Partial inner themes now fall back to global
values under the current mode. Consumers that need outer theme values must
declare them explicitly in the selected theme's configuration. Replace tests
expecting outer-theme completion, ancestor-only mode matching, or skipped
default-mode resets with the new contracts.

### Context consumers

- **Official filter — implemented:** selection behavior uses `data-filter-mode`,
  preserving `single`, `multiple`, and the default behavior. Shortcut selectors,
  README, stories, and tests use this attribute. `data-mode` is reserved for
  Standard's pending migration. Once that migration ships, a filter can carry
  both `data-mode="dark"` and `data-filter-mode="multiple"` independently.
- **Storybook:** replace `.storybook/preview.tsx`'s class-based theme decorator
  with an attribute-based decorator that writes `data-mode`. Toolbar changes
  must update the preview's mode attribute, rendered palette, and conditional
  utilities; remove the decorator's old mode classes.
- **Editor:** values of the four context attributes are not class usages.
  Exclude their literal value ranges from utility highlighting, hover, and class
  references, even when a name equals a registered shortcut such as `card`.
  Keep class diagnostics/completion out of those values; do not add attribute
  completion in this migration. General source extraction may conservatively
  collect matching strings; that does not make an attribute value a class usage.

Keep lexer-only tests that parse bare strings. Migrate ordinary-rule fixtures to
colon tokens, or register actual shortcuts when shortcut behavior is being tested.
Keep negative generation tests for retired names. Never relabel a bare ordinary
rule as a shortcut solely because it emits multiple declarations or uses a layer.

Keep v00 and published usage examples aligned with the current runtime, including
the implemented Official filter attribute. When the remaining migration ships,
update them together and fold this spec into v00.

## 7. Verification and acceptance

Use `bun:test` and direct `assertRule`, `assertMerge`, or `assertMatched` assertions
for Standard rules. Extend the existing suites rather than duplicating the audit.

| Area | Required evidence |
| --- | --- |
| Ownership | Static bare registration fails; dynamic bare rule handlers are never called; valid static/dynamic/nested/inline shortcuts succeed. Use parser classification for colon edge cases without adding value validation. Preserve hooks/variants that resolve to registered shortcuts; reject bare rewrites that only reach ordinary rules. Preserve prefixed shortcut leaves and public expansion→stringification calls; reject bare leaves given forged metadata, external entries, or modified expansion arrays. Distinguish dynamic shortcut decline from selected unresolved bodies. Cover direct `parseUtil`, aliasing, caches, and reload recovery. |
| Utilities | For all 9 renamed tokens, single-token declaration equivalence after selector normalization, layers, registrations, importance, condition order, and merge results. Test divider conflicts in raw markup, shortcuts, and both directive/PostCSS `@apply` paths against their ordering contracts. Retired names and unsupported activation values generate no built-in utility CSS. |
| Theme selection | Test self-inclusive ocean → forest → ocean and same-theme repetition. Missing attributes inherit the nearest theme; empty/unknown values block outer themes and select global values under the current mode. Removing/changing an attribute immediately selects the appropriate pair. Theme-only and mode-only boundaries preserve the other context. Cover all relative placements, reversed theme declaration order, and removal of old class completion/merge behavior. |
| Theme variables | Partial/radius-only inner themes fall back to global/current-mode values, including colors and non-color scales. Variables present only in an outer theme become invalid; aliases and inactive internal mode bindings cannot retain or resurrect it after later mode changes. Compare an inner theme's managed values with the same theme/mode pair outside the outer theme, holding application-variable context equal. Cover full/on-demand/disabled preflight, custom prefixes, preflightBase, and consumer fallbacks. |
| Context names | Preserve nonempty literal programmatic theme/mode names, including spaces, quotes, backslashes, and Unicode. Internal variable declarations and references keep identical logical names in full/on-demand output with default/custom prefixes. Empty configured theme/mode names, empty defaultMode, and non-round-tripping names fail across hooks, prepared commits, and live mutation consumption without collisions. |
| Mode conditions | Test self-inclusive dark → light → dark, repeated same-mode markers/conditions, contradictory conditions, and child/sibling/pseudo-element targets across boundaries. Dark/light identities work without palette overrides. Empty/unknown values block outer modes; attribute removal re-evaluates same-element aliases before inheriting an outer mode. Cover unmarked behavior, OS-query independence, unsupported mode negation, aliases with complex/list selectors, same-element ambiguity and attribute priority, and fixed condition specificity. Conditions work with preflight disabled. |
| Mode variables | Test default-mode restoration, sparse custom modes, variables present only in another mode becoming invalid, and alias chains for the selected theme. Cover default light/dark/custom names, modes defined only by inactive themes, interleaved theme/mode boundaries, dynamic attribute updates, and full/on-demand equivalence. Preserve ordinary CSS inheritance and the selected theme's non-mode variables. |
| Relationships | Both group and peer presence match their unnamed conditions, including when names are present; empty values match no named condition. HTML omitted/empty values are equivalent; React empty strings remain anonymous, booleans remain literal named values, and undefined removes the attribute. Cover multiple names, nested descendants, following siblings, and case-sensitive names. Quotes, backslashes, brackets, Unicode, empty names, and invalid characters cannot inject selectors or collide. |
| Integrations | `@apply` and autocomplete placeholder aliases work; compile-class still owns generated shortcuts. Audit theme fragments and decorated theme markers without treating their old indicator as theme activation. `data-group="card"` is not highlighted or referenced as the `card` shortcut, while `class="card"` is. The Storybook toolbar sets `data-mode`; filter selection via `data-filter-mode` works independently of it. |
| CSS Modules | In directive/PostCSS paths, `@apply` alone collects on-demand theme dependencies without a theme class token. Theme/mode preflights retain global attribute scopes while consumer selectors such as `.panel` remain local. |
| Publication | Generated vocabulary, examples, class completion, diagnostics, source comments, README, and self-contained Skill references agree. No new bare utility allowlist or compatibility escape hatch. |

Focused commands, followed by the full gate:

```sh
bun test packages-engine/core packages-engine/rule-helpers packages-engine/config packages-engine/classes
bun test packages-presets/preset-standard packages-presets/preset-official
bun test packages-engine/autocomplete packages-integrations/directives packages-integrations/postcss packages-integrations/language-service
bun test scripts/preset-autocomplete.test.mjs scripts/teacss-skill-references.test.mjs
bun run check:generated
bun run verify
```

Extend the existing theme browser fixture for attribute scopes and add focused
rendered cases to the Standard preflight fixture for reverse spacing, additive
masks, and relationship selectors. Test default mode selectors separately from
explicit `modeSelectors` aliases; the current theme fixture configures selectors
on both generators and cannot alone verify the new default. Run each fixture
and inspect its printed URL:

```sh
bun packages-presets/preset-standard/tests/theme-browser.ts
bun packages-presets/preset-standard/tests/preflight-browser.ts
```

Compare computed behavior with the current implementation under the documented
name/attribute mapping, including RTL and vertical writing modes where relevant.
Use the explicit new expectations for conflicting divider widths, nearest-theme
selection, nearest-mode conditions, complete context variable resets, custom mode
aliases, and named group/peer matching; these cases intentionally differ from
the old behavior.
Test group and peer on separate elements, not just generated selector strings.
Browser checks are additional to `bun run verify`.

Implementation is complete when the above contracts pass, every generated bare public
candidate has shortcut ownership, all default context markers use the specified
attributes, themes and modes obey their independent nearest boundaries, and
consumers no longer depend on retired built-in spellings.
