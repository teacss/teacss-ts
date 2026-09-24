---
source-proposal: v00-teacss
status: draft
---

# Spec: Bare names belong to shortcuts

The naming policy is approved. This document proposes the complete migration;
its new spellings and API changes are not implemented. It replaces the audit
checklist in this file. The [current contract](../proposals/v00-teacss.md) remains
the authority for shipped behavior.

## Objective and decisions

Make a class token's shape explain its role:

- Ordinary utilities use `property:value`, including explicit activation.
- A bare generated token is owned by a registered shortcut.
- DOM context such as theme, mode, group, and peer uses attributes.

Use one pre-1.0 breaking migration, without built-in aliases or a compatibility
flag. Standard continues to register no shortcuts. Official shortcuts and the
`css-*` shortcuts created by compile-class retain their ownership and behavior.

The scope is naming, ownership enforcement, and the necessary consumer migration.
It does not add deactivation states, conditional theme activation, a new Classes
coverage algorithm, or automatic source rewriting for applications.

## 1. Utility migrations

| Current spelling | Replacement | Accepted values |
| --- | --- | --- |
| `divide-x`, `divide-y` | `divide-x-width:1`, `divide-y-width:1` | Existing width grammar, unchanged. |
| `space-x-reverse`, `space-y-reverse`, `space-a-reverse`, `space-c-reverse` | `space-x-reverse:on`, `space-y-reverse:on`, `space-a-reverse:on`, `space-c-reverse:on` | Exactly `on`. |
| `mask-g-linear`, `mask-g-radial`, `mask-g-conic` | `mask-g-linear:on`, `mask-g-radial:on`, `mask-g-conic:on` | Exactly `on`. |
| `theme-<name>` | `data-teacss-theme="<name>"` on the element | A declared theme name; see section 2. |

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
  non-last-child targeting, layer placement, and importance stay equivalent.
- **Reverse spacing:** retain each axis's reverse variable and its non-inheriting
  registration. Conditions attach to the container. The reverse token and its
  size token remain separate merge contributions; preserve their CSS sort order.
  `space-x:reverse` remains a potential named spacing value, not a reverse switch.
- **Additive masks:** keep fixed linear/radial/conic layer order, neutral fallback
  layers, default `mask-composite:intersect`, and family-specific inputs. Multiple
  activators coexist. `mask-g:linear` and its peers still select a single source;
  they are not aliases for the additive forms.

## 2. Theme and mode are DOM context

### Named themes

Replace theme classes with one exact-value attribute:

```html
<section data-teacss-theme="ocean" class="p:4">
  <p class="text-color:$color-foreground">Content</p>
</section>
```

Keep `@custom theme <name>`, `theme.themes`, existing name validation, and entry
validation. Entry names still follow `[a-z][a-z0-9]*(?:-[a-z0-9]+)*`, with
`dark` and `light` reserved. This migration does not widen accepted theme names.

Preflight uses `[data-teacss-theme="ocean"]` wherever it previously used
`.theme-ocean`, including nested variant bindings and combinations with modes.
Preserve the existing zero-specificity wrapping, dependency rebinding, variable
prefix handling, and on-demand closure. Attributes do not force all theme
variables into on-demand output; referenced utilities still determine the closure.
`preflight: false` still disables theme variables.

Remove the `theme-*` placeholder rule, its `--T-theme` indicator, the Classes
theme conflict family, and configuration-generated theme class completion.
Keep `@custom` diagnostics. Attribute completion is outside this change;
unknown attribute values select no declared theme and receive no class-token
matched/unmatched diagnostic.

A theme attribute holds one name, not a list; old markup with multiple theme
classes must choose one value. Omitting or removing it restores
normal inheritance from the surrounding context; it does not force the root
palette. Components choose the value through props or state. `cn`, recipe class
fragments, safelists, shortcuts, `@apply`, and `:css:` cannot set DOM attributes.
Migrate those uses to markup or component props. No `theme:<name>` utility is added.

### Modes

Default mode selectors become exact attribute selectors:

| Current default | New default |
| --- | --- |
| `.dark` | `[data-teacss-mode="dark"]` |
| `.light` | `[data-teacss-mode="light"]` |
| `.<configured-mode>` | `[data-teacss-mode="<configured-mode>"]` |

Keep `@dark`, `@light`, `@os-dark`, and `@os-light` unchanged. A custom mode still
does not create an `@<mode>` condition automatically. `modeSelectors.dark/light`
continues to override the default with the caller's exact selector, including
application-owned class selectors. There is no implicit old-class fallback.

A mode attribute holds one exact configured name. For old elements carrying
multiple mode classes, the application must select one value during migration.
Preserve existing ancestor matching: an inner light marker does not necessarily
cancel an outer dark condition. Preserve the default-mode preflight behavior;
this change does not introduce nearest-mode resolution or new reset rules.

Keep all existing arrangements: mode above a theme, on its element, and below it;
nested themes must retain their current inheritance and dependent-alias behavior.

## 3. Relationship markers use attributes

Keep the complete condition vocabulary and relation direction. Use these marker
selectors; named peers also become eligible for unnamed peer conditions:

| Old class | New markup | Selector used by conditions |
| --- | --- | --- |
| `group` | `data-teacss-group=""` | `[data-teacss-group]` |
| `group/card` | `data-teacss-group-name="card"` | `[data-teacss-group-name~="card"]` |
| `peer` | `data-peer=""` | `[data-peer]` |
| `peer/field` | `data-peer="field"` | `[data-peer~="field"]` |

Unnamed markers use presence semantics. Use explicit empty strings in HTML and
JSX examples, not JSX boolean shorthand. Named attributes hold a list separated
by ASCII whitespace. Multiple names can be active on one element.

Group keeps separate unnamed and named attributes; they are independent and may
coexist. A named-only group must not trigger an unnamed group condition.

Peer uses one `data-peer` attribute. Presence matches unnamed `@peer-*`
conditions regardless of the value; an empty value enables only unnamed
conditions. Each name in a nonempty value additionally enables the corresponding
`@peer-*/<name>` conditions. For example, `data-peer="field choice"` matches
unnamed peer conditions and conditions for both `field` and `choice`.

```html
<div data-teacss-group="" data-teacss-group-name="card panel">
  <span class="opacity:80@group-hover opacity:100@group-hover/card">Label</span>
</div>
<input type="checkbox" data-peer="field" />
<span class="d:none d:block@peer-checked">Any peer checked</span>
<span class="d:none d:block@peer-checked/field">Selected</span>
```

Both peer spans above respond to the checkbox. This deliberately broadens the
old named-only peer behavior: migrating `peer/field` to `data-peer="field"`
also makes it visible to unnamed conditions. Migrate unnamed peer conditions
that relied on isolation to explicit names. There is no separate anonymous-peer
attribute or compatibility alias.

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
theme and mode values. Preserve selector specificity: one class selector becomes
one attribute selector, with existing `:where()` / `:is()` placement unchanged.

## 4. Enforce ownership at rule resolution

### Input and output boundaries

Keep the shared parser and its `keyword` flag vocabulary-neutral. Parsing a bare
string is legal; resolving it as an ordinary rule is not. Arbitrary application
CSS classes and output selectors are outside the utility naming contract.
Programmatic shortcut names remain syntax-neutral: bare names require shortcut
ownership, but shortcuts are not newly forbidden from containing a colon.
The existing bare-name grammar for CSS `@shortcut` declarations stays unchanged.

The generator must distinguish shortcut expansion from ordinary rule dispatch:

1. A bare public candidate must resolve through registered static or dynamic
   `shortcuts`. No ordinary rule handler may generate it.
2. An ordinary rule's original utility input and effective matching token must
   have a top-level `property:value` body, using the shared parser. For leaves
   created by a registered shortcut expansion, complete the original leaf with
   its inherited prefix before this check. Public source input is checked before
   hooks. `!` and conditions do not supply a missing property/value delimiter.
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

Validate effective static rule names when building or refreshing rule indexes,
including after configuration hooks and supported mutation paths. A bare effective
name fails with `TypeError`; its message identifies the token and instructs the
author to use `shortcuts` or a declaration name. Failed reloads retain the last
valid configuration.

Do not attempt to prove every regex language safe. Dynamic rules may remain
registered, but bare ordinary inputs are rejected before their handlers run;
their declaration inputs continue to work. Unregistered bare source strings stay
unmatched under existing diagnostic filtering, avoiding warnings for arbitrary
application class names. A registered shortcut whose body cannot resolve follows
the existing unresolved-shortcut behavior, not an ordinary-rule fallback.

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
importance, and ordered conditions. Remove Standard's retired keyword entries and
its theme-name matcher. Attributes are owned by component props, not Classes.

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
`!`, distinct condition sequences, broad/narrow divider widths, raw mask sources,
and independent mask inputs. Theme selection moves out of this equivalence test
because it is now an attribute, not a class-string operation.

## 6. Migration scope and release boundary

Ship the changes together in the next explicitly breaking pre-1.0 release;
do not split the new documentation and old runtime across published packages.
No version bump or publication occurs as part of writing this spec.

| Owner | Implementation and consumer changes |
| --- | --- |
| `packages-engine/core/` | Rule indexing/dispatch, original-input ownership, shortcut paths, and generator fixtures. |
| `packages-engine/rule-helpers/` | Builders, public types/exports, JavaScript validation, tests, and README. |
| `packages-presets/preset-standard/` | Rules, merge plugin, theme preflight, mode/relationship selectors, options/docs, and browser fixtures. |
| `packages-engine/config/` | Remove theme class completion; preserve theme declarations and diagnostics. |
| Autocomplete, language service, directives, adapters | Exercise the shared naming boundary, alias paths, `@apply`, source rewriting, and configuration reloads. |
| Official, examples, stories, tests | Translate utility bodies and markup, theme props, selectors, DOM queries, and `classList` mutations. |
| Vocabulary and published `skills/` | Update authored vocabulary and examples, then regenerate derived tables/property references. |

Inventory `theme-*`, mode classes, and relation markers in JavaScript as well as
markup. Replace class-based theme switching with attribute updates, and migrate
components that previously selected themes through recipe variants. Application
CSS selecting retired classes needs the same migration; do not blindly replace
unrelated external class names or CSS property names.

Keep lexer-only tests that parse bare strings. Migrate ordinary-rule fixtures to
colon tokens, or register actual shortcuts when shortcut behavior is being tested.
Keep negative generation tests for retired names. Never relabel a bare ordinary
rule as a shortcut solely because it emits multiple declarations or uses a layer.

Until implementation ships, v00 and published usage examples describe the current
runtime. On completion, update them together and fold this spec into v00.

## 7. Verification and acceptance

Use `bun:test` and direct `assertRule`, `assertMerge`, or `assertMatched` assertions
for Standard rules. Extend the existing suites rather than duplicating the audit.

| Area | Required evidence |
| --- | --- |
| Ownership | Static bare registration fails; dynamic bare handlers are never called; valid static/dynamic/nested/inline shortcuts succeed. Preserve prefixed shortcut leaves while rejecting caller-forged expansion arguments. Cover hooks, internal rules, direct `parseUtil`, aliasing, cache hits, and reload failure recovery. |
| Utilities | For all 9 renamed tokens, equivalent declarations after selector normalization, layers, registrations, importance, condition order, and merge results. With built-in presets alone, retired names and unsupported activation values generate no utility CSS. |
| Theme | Direct attributes activate declared themes; unknown/missing values follow inheritance. Test nested variants, all three mode placements, custom variable prefixes, full/on-demand/disabled preflight, and removal of old completion/merge behavior. |
| Mode | Default attributes and explicit custom selectors work. Old classes have no default effect. Preserve ancestor matching and existing default-mode behavior. |
| Relationships | Group retains unnamed/named isolation and coexistence. Peer presence matches unnamed conditions, including when names are present; empty values match no named condition. Cover multiple names, nested descendants, following siblings, and case-sensitive names. Quotes, backslashes, brackets, Unicode, empty names, and invalid characters cannot inject selectors or collide. |
| Integrations | `@apply` and autocomplete placeholder aliases work; compile-class still owns generated shortcuts; old theme fragments do not falsely activate themes. |
| Publication | Generated vocabulary, examples, class completion, diagnostics, source comments, README, and self-contained Skill references agree. No new bare utility allowlist or compatibility escape hatch. |

Focused commands, followed by the full gate:

```sh
bun test packages-engine/core packages-engine/rule-helpers packages-engine/config
bun test packages-presets/preset-standard packages-presets/preset-official
bun test packages-engine/autocomplete packages-integrations/directives packages-integrations/language-service
bun test scripts/preset-autocomplete.test.mjs scripts/teacss-skill-references.test.mjs
bun run check:generated
bun run verify
```

Extend the existing theme browser fixture for attribute scopes and add focused
rendered cases to the Standard preflight fixture for reverse spacing, additive
masks, and relationship selectors. Run each fixture and inspect its printed URL:

```sh
bun packages-presets/preset-standard/tests/theme-browser.ts
bun packages-presets/preset-standard/tests/preflight-browser.ts
```

Compare computed behavior with the current implementation under the documented
name/attribute mapping, including RTL and vertical writing modes where relevant.
Test group and peer on separate elements, not just generated selector strings.
Browser checks are additional to `bun run verify`.

Implementation is complete when the above contracts pass, every generated bare public
candidate has shortcut ownership, all default context markers use the specified
attributes, and consumers no longer depend on retired built-in spellings.
