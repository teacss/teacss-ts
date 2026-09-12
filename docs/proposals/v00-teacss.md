# TeaCSS v0 Current State

Status: implemented, workspace version 0.5.2, pre-1.0.

TeaCSS is an LLM-friendly atomic CSS toolkit. Its tokens resemble CSS
declarations so people and language models can predict the generated output.

This is the single current-state design record. Package READMEs define public
APIs, code and tests define exact behavior, the published Skill and Storybook
define vocabulary, and Git preserves history.

## Design principles

1. Predictability over brevity.
2. Explicit CSS-like names over framework-specific shorthand.
3. One suffix condition model for state, responsive behavior, relations,
   selectors, and at-rules.
4. Core owns mechanisms; presets own vocabulary.
5. Unsupported input stays unmatched instead of producing guessed CSS.

## Language contract

A token has this shape:

```text
(property:value | keyword)[!](@condition)*
```

Examples:

```text
p:4
m:-2
bg-color:red-500@hover@md
{p:4;text-color:white}@hover
```

### Utilities and values

- Use colon syntax such as `p:4`, never `p-4`.
- Negative values stay after the colon: `m:-2`.
- `!` follows the value and precedes conditions.
- `$name` emits `var(--name)`; `$name|fallback` nests fallbacks; and
  `$name:value` defines a variable.
- `[…]` carries an arbitrary value. It must be structurally valid and respect
  a property's top-level component limit, but otherwise emits verbatim.
  Inside brackets, `_` represents a space and `\_` a literal underscore
  where the position is ambiguous.
- Presets own accepted names and value grammars. An unknown value emits no CSS.

Standard emits native `border`, `border-image`, `outline`, `grid-area`,
`grid-column` / `grid-row`, and `transition` shorthands before their component
overrides. This preserves explicit longhands retained by `cn`.
Logical `border-a/c-width` and `border-a/c-style` accept two bracketed
components; physical x/y and single-edge forms accept one. Bare `bg-size` and
`mask-size` reject negative numeric literals; bracketed values remain raw.
Animation name/timeline and transition-property brackets also remain raw,
including nested variable expressions.

Border-spacing axis state uses non-inheriting internal properties, with zero
fallbacks. Gradient rules register only preset-owned properties they write or
reference, including shared fallbacks and the neutral layers needed for
additive masks; unrelated surfaces and families are not registered.

Bare names are allowed only for behavior that has no useful
`property:value` form. Standard's bare rules are generated-mask activators,
`divide-x` / `divide-y`, `space-*-reverse`, and declared
`theme-<name>` variants. Standard owns no shortcuts. Application shortcuts
and the separate Official preset may define other bare names.

### Conditions

Conditions always follow the utility:

```text
p:4@hover
content:empty@::before
d:none@[li.active&]
```

Conditions are ordered AND operations. `@!disabled` negates a condition only
when CSS has a representable negative form. Core handles subject selectors
such as `@.class` and targets such as `@>li`; presets add named and arbitrary
conditions. An unresolved condition leaves the complete token unmatched.
Subject class/id conditions reject invalid identifiers and incomplete compounds,
including negated forms and prefixes before pseudo-elements; escaped identifiers
remain supported.
Pseudo-element names must start CSS identifiers. Invalid starts such as `@::5`,
`@::-5`, and `@::-` leave structural tokens unmatched; non-ASCII and escaped
starts remain supported without a preset vocabulary whitelist.
Legacy pseudo-elements and supported functional chains are identified by decoded
CSS names, preserving original spelling in output. Escapes and comments between
the colon and name cannot bypass the pseudo-element count or canonical placement.
Hex escapes consume at most six digits and one optional CSS whitespace terminator
(including CRLF as one); additional top-level whitespace remains invalid.
Structural selectors allow comments between separate CSS tokens: a class dot
or pseudo-class colon and its name, and the two pseudo-element colons
(`@:/**/:before` is a pseudo-element condition). The same applies to states
following `::part()`. Comments do not join split identifiers, hash tokens,
or function tokens: `#/**/id` and `:not/**/(...)` remain invalid.
Function arguments in supported pseudo-element chains treat only CSS whitespace
as empty, preserving non-ASCII identifiers such as NBSP. Chain gaps accept only
comments or permitted part states, never whitespace or extra identifier characters;
the same validation applies to resolver-authored contributions.
Structural whitespace checks use CSS whitespace, not JavaScript `\s`, preserving
non-ASCII identifier characters such as NBSP in subject and target conditions.
Quoted structural strings reject raw CSS newlines (LF, CR, form feed), but retain
escaped line continuations, including CRLF as a single normalized newline.
Outside quoted strings and comments, backslash-LF/CR/form-feed sequences are invalid CSS
escapes: structural conditions reject them, including inside nested selector
arguments, instead of merging invalid selectors into otherwise valid rules.
Condition splitting preserves CSS escapes and block comments outside brackets,
so escaped `@` or punctuation inside comments cannot create condition boundaries.
Supported `::part()` / `::slotted()` pseudo-element chains also allow intervening
CSS comments, including when the chain spans separate condition segments.
For `::part()`, intervening pseudo-classes remain on the part, as in
`@::part(tab):hover::before`; this does not permit class/id/attribute insertions
or extend the same state syntax to `::slotted()` chains.
Target-selector validation ignores CSS comment contents, including inside
functions and attributes; missing closing delimiters still leave tokens unmatched.
Structural subject and target conditions also reject empty, CSS-whitespace-only,
or comment-only attribute selectors, preventing invalid arms in merged rules.
Empty quoted attribute values and non-ASCII attribute names remain supported.

Selector roles assemble in canonical order while conditions within the same
role keep authored order. Inside `@[…]`, a type selector precedes the implicit
subject: use `@[li&]`, not `@[li]` or `@[&li]`.

### Groups and extraction

`{a;b}@condition` expands to atomic tokens with the outer condition appended.
Groups may nest up to five levels and work in scanned classes, explicit token
lists, programmatic safelists (including callbacks), shortcuts, `@apply`, and compile-class.
Each enclosing condition is appended to every nested member, not just the last:
`{{p:4;m:2}@hover}@md` becomes `p:4@hover@md m:2@hover@md`.
Group scans preserve CSS escapes outside literal brackets too: escaped condition
punctuation is neither a member separator nor a group/suffix boundary, including
when an expanded inner group is read again by its enclosing group.
Before its final split, the default extractor masks escaped quote/backtick,
semicolon, and brace characters in condition suffixes, then restores each token.
This does not change host quote splitting outside conditions or whitespace
boundaries, and authored placeholder text remains intact.
Structural selector conditions additionally preserve non-ASCII space-like
identifier characters such as NBSP, including escaped forms. Protection happens
before group expansion and attribute scanning, and unquoted HTML class values
are not truncated at those characters. Source line separators U+2028/U+2029 and
whitespace outside structural conditions retain their existing boundary behavior.
Quoted attributes attached to structural condition selectors are masked too,
including consecutive attributes, empty values, and quoted spaces. This applies
to source groups as well as individual tokens. Host arrays and decorator indexes
remain available for class extraction; malformed multiline attributes cannot
absorb following lines.

Extraction splits on whitespace only outside attached literal regions.
Unquoted HTML `class` attributes are supported; JSX and TSX braces remain host
expressions. JavaScript, TypeScript, JSX, TSX, and MDX use file-aware parsing
rather than HTML guesses.

Compatibility variant-group helpers prevalidate all `MagicStringLike` target
ranges before writing. Existing edit conflicts or unreadable ranges cannot leave
earlier groups partially expanded; unrelated edits remain intact. Custom
`overwrite()` failures are not transactionally rolled back.
Their bounded separator cache compiles regexes only on a miss; cache hits reuse
the matcher, while `makeRegexClassGroup()` still returns an independent copy.
Separator and collapse-prefix snapshots recheck own entries during traversal;
getter-driven deletions cannot introduce inherited separators or prefixes.

## Engine and generation

```text
CSS entry -> config -> extraction -> token set
token -> parse -> conditions -> normalize -> match -> generate -> tooling
```

`@teacss/core` is vocabulary-neutral. It owns parsing, extraction, custom
rules and shortcuts, preflights, layers, and generation.
Bounded map computed insertion validates callbacks before cache-hit returns and
passes canonical positive zero for either signed zero key.
Bounded map capacity checks count native storage minus retained entries, not
the eviction index. Equal-size native key replacements and later stale-key
reuse cannot bypass direct, helper, or retained-replacement capacity checks.
Dynamic-rule prefix indexing falls back to full matching beyond 64 nested
groups or 256 prefix combinations; these optimization limits do not reject rules.
Static and dynamic shortcut lookup ignores `prefix` inherited from
`Object.prototype`, while retaining explicitly supplied metadata prototype
prefixes in prepared configurations. Each lookup branch captures the prefix once.
External expansion lists are reindexed on each lookup without replacing the
config-owned shortcut index; tuple matcher and prefix edits remain visible.
Direct shortcut expansion checks current prepared-config changes before lookup,
so renamed entries, edited prefix arrays, and static/dynamic matcher changes do
not leave obsolete index keys active. Generation-owned contexts keep their
existing boundary checks instead of rescanning per recursive expansion.
That exemption ends when the context's parsing finishes or throws; subsequent
public calls with a retained context check current prepared-config edits again.
Missing-utility warnings inside shortcuts are staged until successful shortcut
stringification, then emitted in expansion order only while the config remains
current. Failed stringification does not consume warning deduplication.

Generation may run rules concurrently, but output remains deterministic.
The deprecated constructor shares one lazy initialization attempt among waiting
calls. Failure rejects those calls and releases the attempt so a later operation
can retry; it never schedules a background retry. `createGenerator()` remains
the recommended entrypoint.
Initial rule snapshots are captured before publishing live config. A snapshot
failure leaves the generator uninitialized and retryable; reentrant replacement
during capture is preserved without an obsolete initialization event.
Explicit replacement preparation does not initialize the old constructor
configuration; `setConfig()` can recover from an invalid initial configuration,
and `prepareConfig()` keeps an uninitialized live generator untouched.
Calling `setConfig()` without a replacement does not trigger initialization.
Candidate identity is rechecked after commit validation reads mutable config:
reentrant candidate replacement rejects the outer commit before changing live
state or notifying observers.
Configuration `configResolved` hooks run sequentially in resolved preset order,
then the user hook. Returned promises are awaited before rebuilding rule indexes;
throws and rejections abort resolution without committing a failed candidate.
Return values are ignored and hooks modify the supplied config directly. The
existing void callback type retains compatibility with async functions and
synchronous callbacks returning ignored values; config-event observers keep
their separate post-commit diagnostic behavior.
Content pipeline filter merging accepts large preset compositions without
depending on the runtime's function-argument limit; filter order and identity remain intact.
Rule, variant, and configuration-observer results capture a callable `then` once
before asynchronous assimilation; synchronous results keep their fast path.
Declaration tuples may carry an optional third slot (`operators`). Core preserves
this entry data for custom processors but does not execute an operator language;
CSS serialization reads only the property and value.
Rule-generator results prefer an available async iterator without consulting
the sync iterator. Native iteration captures `next` once, reads each yielded
value once, and rejects non-object iterator steps; shared-prototype iterator
hooks remain excluded.
Matched tokens preserve input order; CSS sorts by layer, parent, rule, and
configured ordering. Width media queries emit after other at-rule parents for
the mobile-first cascade. Only the current parent query's actual bounds affect
width ordering; comments, quoted text, and nested parent queries do not.
Negated queries are nonnumeric even when `not` uses CSS identifier escapes.
Negation checks compare whole names, not fragments within names such as
`not-feature`. Escape decoding never turns identifier data into width syntax,
and the emitted query retains its authored spelling.
Composed parent chains treat escaped punctuation as data, not as quote or block
boundaries. This keeps subsequent parents separate in both generated utilities
and `constructCSS()` output, including after a name ending in a hex escape.
Comparable widths include all small/large/dynamic logical viewport units and
root-font units (`rex`, `rch`, `rcap`, `ric`). Each stays on its own scale for
media ordering and `@screen at-*` bounds; no pixel ratio is assumed for them.
`comparableWidth()` returns `null` when the parsed number or its pixel conversion
overflows the finite numeric range. Such values do not determine numeric ordering
or bound `@screen at-*` ranges; authored CSS remains unchanged. Finite values
survive overflow in the six-decimal rounding intermediate without rounding.
Width values and media-feature boundaries recognize only CSS whitespace: space,
tab, LF, CR, and form feed. NBSP, Unicode line separators, and other JavaScript-only
whitespace do not turn unknown units, feature names, or at-keywords into width
queries. Width values must consume the entire input, including its final character.

The default internal layer order is:

```text
imports -> properties -> preflights -> shortcuts -> primitives -> utilities
```

The experimental generation `scope` accepts a selector list. Every scope arm
applies independently to every generated selector arm, including explicit
scope placeholders; functional, quoted, escaped, and commented commas are not
list separators. This preserves each arm's specificity without styling the
scope root itself. Rule metadata `noScope` continues to bypass scoping.
An empty string disables scoping. Empty or comment-only list arms reject
generation with a `TypeError` before returning a lazy result, including empty
builds. This is not a complete CSS selector validator.
Selector-list boundary cleanup removes only CSS whitespace. Escaped whitespace,
hex-escape terminators (including CRLF), and non-ASCII identifier characters
remain intact in both generated selectors and scope lists.
Interior `$$` placeholder replacement preserves a separating space, even after
escaped commas or braces; removing or inserting a scope cannot merge the
surrounding compound selectors. Functional selector lists retain that space too.
Adjacent placeholders can share boundary whitespace. Each is replaced with the
current scope arm, preserving repeated nesting; unscoped output removes them all
without leaving internal markers or extra separators.

Rule declaration tuples are copied before variant or postprocessor callbacks
receive them. In-place edits cannot rewrite the original static/dynamic rule
body, inline shortcut values, or input passed to `constructCSS`. The no-extension
path avoids copying declarations that Core only reads.
Rule callbacks bind `currentSelector` and `variantMatch` to their own parse
branch, including shortcut leaves, while retaining the outer `rawSelector` for
styling. `parseUtil()` preserves its caller's matching context and binds local
rule/`constructCSS()` callbacks to the captured parse configuration; asynchronous
variant reloads cannot mix old rules with new postprocessors.
Direct `parseUtil()` retries obsolete variant/rule failures as well as results
after in-place edits to its current prepared configuration. Genuine failures
retain their rejection value, and replaced-config contexts are not rebound.
Activation records are guarded by the parse's config identity and runtime
revision: an obsolete async result cannot restore retired rules after a
concurrent call has already refreshed prepared-config indexes.
Late branches from an obsolete parse cannot append rule details to a shared
`context.rules` after a retry; retained replaced-config contexts still record
their own rules when parsed directly.
Condition descriptor caches separate retained old configurations from the live
configuration revision, including cached unresolved conditions. Parsing either
configuration cannot populate or consume the other's descriptors.
Consumer-facing context copies in parsed tokens, extended-info data, and
preflight utilities preserve their source configuration binding; reusing them
after a reload cannot mix old context callbacks with new rules or postprocessors.

Functional `symbols.variants` callbacks receive a private handler array for the
current rule output. List edits cannot change the matched context or sibling
outputs, including outputs expanded through shortcuts. Handler objects retain
their identity and prototype hooks; this boundary copies the list, not handlers.
When applying handlers, Core captures their fields and both parent-tuple slots
before callbacks run. Callback edits cannot rewrite that application's parent
query or explicit parent order.

Layers may emit as native CSS `@layer` blocks. `outputToCssLayers.allLayers`
declares configured and actually used layers together, preserving sorted cascade
order for custom rule and preflight layers. Unused configured layers remain in
the declaration, including for partial `getLayers()` reads; aliases and `null`
opt-outs still apply. Equal rule bodies can merge
selectors, except vendor-prefixed pseudo selectors, which stay isolated so one
unsupported selector cannot invalidate another. This check distinguishes escaped
class-name text from real pseudos after paired backslashes and recognizes CSS
comments between a pseudo's colon and its vendor-prefixed name. Pseudo-like
text inside comments and attribute strings does not disable merging.
Vendor detection reads escaped hyphens and letters, including bounded hex
escapes and their CSS-whitespace terminators, without rewriting selector text.
Escaped standard pseudo names and escaped class-name colons remain mergeable.

Unmatched output is silent by default. `unmatched: "warn" | "error"` enables
near-miss diagnostics for candidates with a known or near-known prefix.
Matched-but-empty and blocklisted tokens are excluded. Error mode reports the
complete set before failing generation.
Empty static matches retain actual parse evidence through preprocessing,
variants, and cache replay; stripping syntax from an unmatched token does not
prove a match. They remain absent from emitted utility counts and alias groups.
Spelling suggestions retain declaration importance; editor quick fixes also
retain the original condition chain. Diagnostic boundaries use the shared token
parser, including comments inside literal values.
Diagnostic matching and spelling suggestions respect preset and rule prefixes.
Internal rules never supply spelling repairs. Direct use of an internal static
rule is unmatched, not an intentionally empty public rule; internal expansion
through shortcuts remains supported.
If a diagnostic callback commits a new configuration, generation retries before
publishing stale warnings or errors, including callback-scheduled microtasks.
Unmatched warnings are published only after result construction succeeds and
its layer hooks have settled; failed or superseded construction does not consume
warning deduplication. Commits queued by a custom warning sink still trigger a retry.
Only successfully delivered warnings consume deduplication; a throwing sink
leaves that warning retryable without repeating earlier successful deliveries.
A synchronous sink config commit stops the remaining obsolete warning batch.

`GenerateOptions.isInputCurrent?: () => boolean` is captured once per call and
checked across generation boundaries, config retries, and before Core diagnostic
publication (including shortcut warnings). It must be synchronous and
side-effect-free. False rejects with
`Error("[@teacss/core] Generation input is no longer current.")`; callback errors
propagate and invalid callback types or non-boolean returns reject with
`TypeError`. Rejected asynchronous checks are observed without emitting an
additional unhandled rejection. Failure is terminal for that call; adapters must
refresh external input before generating again. Checks are isolated between
concurrent calls.
File-source generation also preserves caller-check failures when the same check
invalidates extraction; internal snapshot retries cannot revive rejected input.
Reading or validating the caller's input-check option has the same terminal
failure boundary; successful option getters remain single-read across retries.
Runtime extraction snapshots compare own array entries, matching Core extraction;
filling a sparse slot invalidates the batch without reading inherited slots.
Transformer selection, reload snapshots, and removal cleanup likewise ignore
sparse and inherited list slots instead of running unconfigured hooks.
Omission preserves existing behavior; running hooks and already-delivered
diagnostics are not canceled or rolled back.

Configuration reloads are staged and committed atomically. A failed candidate
does not replace the last valid live generator, while its watched source paths
remain available for recovery.
Post-commit observer diagnostics cannot fail the commit or orphan asynchronous
rejections if their logging sink throws; pre-commit hook failures still propagate.
Disabled preflight emission skips reading its configured list without bypassing
configuration resolution or prepared-config validation.
Public extraction preserves a supplied `CountableSet` in its return type; an
omitted or undefined accumulator returns a plain `Set`.
Generation returns a `Map` type only for required `extendedInfo: true`; runtime
boolean flags or optional true options expose the `Set | Map` result union.
`normalizeVariant()` preserves the theme type of function and object variants.
`toArray()` excludes absent input from its element type without stripping
explicit undefined array elements or losing readonly-array inference.
Shortcut priority aggregation avoids argument spreading, so large compositions
do not exceed the runtime's function-argument limit.
`isThenable()` excludes primitive values before reading `then`, while retaining
object and function thenables and propagating object getter errors.
Multi-result variants filter each blocklisted matcher before rule matching or
shortcut expansion; allowed siblings still generate, and wholly blocked tokens
remain excluded from unmatched diagnostics.
Custom regular-expression `exec` callbacks keep the matcher as receiver without
reading `exec.call`, including global, sticky, and frozen matcher paths.
Extractor `extract`, preflight `getCSS`, and transformer `idFilter` hooks also
invoke the function itself without consulting `call`, retaining their receiver
and existing asynchronous or synchronous execution contract.
Variant `match`, `body`, `selector`, and `handle` follow the same invocation
contract; handler snapshots and the synchronous matching fast path are preserved.
Layer sorting, CSS layer aliases, and synchronous/asynchronous rule iterator
methods also invoke the function itself, retaining their receiver.
Dynamic-rule prefix enumeration and dispatch buckets append own array entries;
inherited numeric setters cannot discard prefixes or rules, and keyed/fallback
scan order is preserved.
Condition result lists, delimiter stacks, and pseudo-element chains likewise
retain their own entries through inherited numeric setters.
Condition parsing, resolution, resolver-hook traversal, and selector assembly
recheck own array entries after earlier getters or callbacks. Deleted slots
cannot introduce inherited conditions, resolver hooks, or selector contributions.
Explicit input groups, legacy group expansion/collapse, diagnostic rankings,
suggestions, and edit-distance rows follow the same own-entry write contract.
Unmatched-token indexing captures one static rule map for its contents and cache
identity, excluding absent and deleted static entries. Dynamic rule and metadata
prefix traversal ignores inherited array items for both indexing and probing.
Rule-metadata copies ignore inherited descriptor fields and use prototype-free
descriptors, preserving accessors and layer output under ambient pollution.
`withLayer()` rechecks metadata-slot ownership after getters run, creating an own
slot when the getter deletes it without invoking inherited setters or failing on
inherited readonly slots. Existing readonly own slots still reject writes.
Public extraction leaves unchanged `CountableSet` members and counts untouched,
including zero, infinite, and NaN counts and concurrent caller updates to unchanged tokens.
No-op detection compares counts directly before computing numeric deltas.
Extraction also preserves explicitly authored zero-count membership when the
combined count is zero, without reviving concurrently depleted positive counts.
Runtime file-source generation re-extracts the complete source batch when the
generator configuration is replaced during extraction or CSS generation, or its
extractor list, extraction hooks, or environment mode changes in place. Obsolete
results and failures trigger the same batch retry for prepared configurations.
Runtime extraction snapshots compare hook definitions without invoking getters:
data hooks use function identity and accessor hooks use getter identity, including
class-prototype definitions. Fresh bound return values do not trigger retry loops;
replacing a getter still invalidates extraction. Closed-over state changes need
an explicit configuration update.
Runtime composes this extraction snapshot check with any caller input check,
preventing obsolete token warnings from consuming diagnostic deduplication.
Each file-source startup is observed asynchronously, so a synchronous startup
failure cannot orphan rejections from other in-flight sources.
Grouped nested preset lists and autocomplete template/extractor arrays use only
their own array entries: holes and inherited numeric entries are ignored without
mutating the caller's arrays, consistently with top-level preset lists.
Nested preset cycles are detected using both wrapper and resolved source
identities on the current ancestor path. Fresh promises/factories cannot hide
cycles, while shared presets in sibling branches remain valid. Single-preset
resolution still does not traverse children.
Plain-object theme patches consume nested `$reset` markers even when introducing
a new branch or replacing a scalar. These branches use the same recursive marker
cleanup as explicit replacements, without mutating the caller's patch.
Deep merges reuse each original object's enumerable-own snapshot: overlapping
keys do not reread source getters or promote non-enumerable source properties.
Array patches copy their containers and ignore sparse/inherited slots even when
introducing a key or replacing a non-array value. The `mergeArray` argument only
concatenates when both values are arrays; other array patches replace the value.
Each merge/replacement decision reads its own `$reset` marker once; stripping
the marker does not invoke its accessor again.
Core event unsubscribe functions are inert after a successful call, so repeated
cleanup cannot remove a later subscription of the same callback.
Event dispatch captures one event store and checks listener-slot ownership at
each read, so getter-driven deletions cannot expose inherited listeners.
Changes made by callbacks affect subsequent dispatches only.
Generator configuration notifications likewise capture one store and only own
listener slots, without changing post-commit observer-error isolation.
Failure to read a configuration-observer snapshot is reported without undoing or
rejecting the committed configuration; no partial batch is dispatched.
Unsubscription likewise snapshots own listener slots before filtering; a getter
failure leaves storage unchanged and the unsubscribe function retryable.
Collection deduplication and `BetterMap.flatMap()` recheck array-slot ownership
at each read within the initial length, including after getters or comparisons
delete later slots. Dense-array identity in `toArray()` remains unchanged.
`toArray()` uses one initial length for density checks and compaction, excluding
items appended by getters from the current compacted result.
Array patch copying and recursive reset cleanup use the same own-slot reads.
CSS entry filtering likewise excludes newly exposed inherited entries; CSS
value-list normalization snapshots own items once for classification and conversion.
Array cloning uses one length snapshot for allocation and copying; deleted source
slots become own `undefined` output slots rather than inherited values.
Extractor, preprocessor, variant, and postprocessor loops recheck own slots after
earlier callbacks and awaits. Extractor-returned arrays likewise exclude inherited
tokens exposed by earlier getters.
Variant branch copying, handler snapshots, postprocessor result traversal, and
preflight grouping likewise skip inherited entries exposed during earlier reads.
Generation input arrays, safelist result arrays, sorted layer results, and
`getLayers()` include/exclude lists also recheck ownership while reading, preventing
deleted slots from introducing inherited tokens or changing layer selection.
`symbols.variants` copies only own handlers into callback inputs and out of
callback or array results. Shortcut results are snapshotted once before token
and inline-declaration classification, excluding inherited and repeated reads.
Copied metadata prefix/autocomplete arrays and context handler arrays likewise
exclude inherited items exposed by earlier getters without altering descriptors.
Configuration shortcut parsing and preset/rule prefix copying also recheck own
slots. Initial rule-list copies and post-hook index rebuilds share the same
own-entry cloning path, preventing inherited rules from becoming registrations.
Rule and shortcut tuple cloning checks each required slot immediately before
reading it, rejecting bodies deleted by matcher getters while retaining matcher
values already read from own slots.
Top-level and child preset lists flatten only own list/group items. Configuration
merging likewise rechecks input slots after earlier field getters, preventing
inherited presets or configurations from being loaded or merged.
Merged configuration fields, autocomplete lists and shorthand alternatives,
filesystem/inline sources, and pipeline filters snapshot own items before
flattening or joining, excluding inherited values exposed by earlier getters.
Shorthand dictionaries recheck own keys while reading. Autocomplete and CLI
normalization retains captured singleton values after later source-property
deletions, so subsequent array merges do not discard earlier entries.
`replaceAsync` observes every started replacement even if another callback throws
synchronously, preventing orphaned promise rejections after the operation fails.
The configuration source graph includes package preset entry files and bounded
local preset dependencies. Failed resolution retains imported stylesheets and
previously discovered dependencies so correcting them can trigger a retry.

`getPath(id)` strips the entire first-`?` query suffix, including line terminators,
without modifying the path before it.

## CSS entry

Applications configure TeaCSS in CSS:

```css
@preset "standard";
@preset "official";
@source "./src/**/*.{ts,tsx}";
@safelist "bg-color:red-500 {p:4;m:2}@hover";
@custom {
  --color-brand-500: #0f766e;
}
@custom theme ocean {
  --color-brand-500: #0e7490;
}
@shortcut popup-surface "p:1 rd:2x bg-color:gray-200@hover";
@teacss;
```

No preset is implicit. Entry discovery uses an existing
`package.json#teacss.entry`, then conventional `index.css` or
`src/index.css` files containing a top-level empty `@teacss;`.

- `@preset` selects a vocabulary by short name, package, or local module.
- `@source` adds or excludes globs relative to the declaring file.
- `@safelist` always generates its tokens; directives accumulate and
  duplicates collapse.
- `@custom` defines supported theme values.
- `@custom theme <name>` declares a kebab-case subtree theme variant.
- `@shortcut` defines a syntax-neutral application composition; later
  declarations win.
- `@teacss` marks the generated CSS insertion point.

Unconditional local `@import` files join the configuration graph with cycle
and duplicate protection. Relative paths rebase from the imported file.
Sourced CSS files contribute only `@shortcut` and `@safelist`; entry-only
directives are stripped from non-entry output.

`@teacss/config` resolves entries and local presets. `@teacss/runtime` owns
shared module, token, transformer, watch, and task state.
Nested module cleanup tracks ancestor lifetimes, not copied module identities.
Completed ancestors no longer authorize lock bypass or inherited staged-module
mutation notifications, even while descendant cleanup remains active.
Runtime diagnostic logging failures do not interrupt module cleanup or turn
committed reloads into failures; pre-commit operation errors still propagate.
Reload and invalidation observers retain synchronous registration-order dispatch.
Returned promises do not delay publication; their rejections are observed and
reported as diagnostics, with each thenable's accessor read once.
Runtime reload staging and cleanup aggregate large error lists without relying
on function-argument limits, preserving error order and identity.
Transformer-context Map insertion methods use the active, staged, or detached
backing map, preserving existing undefined values and lazy callback semantics.
Map and Set views preserve `forEach` callback receivers and facade identity,
reject non-callable callbacks even when empty, and do not read `callback.call`.
Transformer ID filtering reads each optional hook once per decision, preserving
the transformer receiver; absent hooks fall back to filtering the current code.
Default pipeline source filtering uses literal supported extensions, including
`.vine.ts`; complete query and fragment suffixes, including line terminators,
are removed before filtering module IDs without changing the preceding path.
Virtual-module regexes match complete IDs, excluding directory-layer and
query/fragment impersonations. Query-aware matching includes line terminators;
layer/query captures are preserved, while full matches include directory prefixes.
`@teacss/directives` implements `@apply`, `@screen`, `theme()`, and
`icon()`.
Applied utility payloads also supply dependency-sensitive preflights in their
own stylesheet, so on-demand theme variables survive CSS-excluded source scans
and entry generation before module transforms. Static resets/full preflights
are not repeated, no atomic selectors are added, and module removal retains no
generator-wide dependency state. The shared helper preserves configured CSS
layers; PostCSS uses the same dependency materialization.
In conventional CSS Modules, dependency preflight selectors stay global while
authored component selectors remain local.

## Official presets

### Standard

`@teacss/preset-standard` provides utilities, theme scales, conditions,
preflight, completion data, and merge footprints.

Standard deliberately owns no shortcuts. Reusable product compositions belong
in application `@shortcut` declarations, custom Core configuration, or the
optional Official preset.

The default preflight emits a low-specificity reset and theme variables.
File-selector buttons inherit input typography and color without suppressing
native appearance. Fieldsets have `min-inline-size: 0` to permit shrinking
below their intrinsic content width; descendants retain their own sizing.
Grouped options in `select[multiple]` and `select[size]` restore 20px of
inline-start padding after the universal reset; explicit utilities still win.
The reset includes heading/link/list normalization, block and responsive media,
table and horizontal-rule baselines, theme-aware monospace text, inherited
control typography, and solid zero-width pseudo-element borders. Small text
uses 80%; sub/sup use 75% without expanding line boxes; titled abbreviations
have dotted underlines; progress aligns to the baseline. Dialog and popover auto
margins restore native centering after the universal spacing reset without
overriding their open/closed display. Explicit margin utilities still win. It preserves
native control appearance, focus, disabled state, and disclosure behavior;
uncontrolled audio remains hidden. A low-specificity hidden-attribute rule
prevents media/summary resets from revealing hidden elements, excluding the
case-insensitive `until-found` state to preserve native discovery. Explicit
display utilities can still override it. Palette and global motion are not reset
responsibilities. Marker-free semantic lists should retain `role="list"` for
Safari/VoiceOver, and utilities or prose restore authored text presentation.
`preflight: "on-demand"` retains the reset but limits variables to the
referenced closure (including sans and mono fonts); `preflight: false` disables
both. No separate reset preset or additional directive is required.

Theme variants emit zero-specificity variable scopes and are activated by their
literal `theme-<name>` class. Only declared variants match. Arbitrary and
variable forms are available only where the property reference lists them.
Variant overrides rebind affected semantic aliases, including transitive
dependencies. Internal per-mode variables preserve variant values when the
mode is above, on, or below its root, including nested variants, without
requiring CSS `@scope`. On-demand output retains only the referenced closure;
pages without an active variant keep ordinary mode-expression evaluation.

The current radius family is `rd:*`; `theme.radius`, `--radius-*`, native
CSS properties, and `corner:*` remain unchanged.

### Official

The `official/commons` Design Story documents application semantic color roles,
live theme swatches, CSS variable definitions and component composition. Standard
provides the base background, foreground and border roles; Official installs
the additional Design semantic colors by default through its theme.
The Design catalogue also covers interaction and soft status colors.
Specimens consume the actual preset defaults;
they do not automatically retheme existing component geometry. The catalogue
keeps existing typography scales, layout-owned variables and runtime positioning
data distinct from these application aliases. Standard-owned background,
foreground, border, radius, spacing and shadow definitions are reused rather
than redeclared. `sm`/`md`/`lg`/`xl` denote breakpoints, not token sizes;
numeric scales use `1x`/`2x`/`3x`. Storybook references
Standard's numeric radius variables directly and defines no radius aliases.
The auxiliary color role is `neutral` (`--color-neutral` and
`--color-neutral-foreground`), replacing `secondary`. Choose one of `gray`,
`mauve`, `slate`, `sage`, `olive` or `sand`, defaulting to `gray`. The surface
uses step 300 and its text step 950 from the same theme-aware family. These
are Official semantic roles, not an added Standard palette or preset option.
Official contributes only `semanticColors`, with no `designVariables`,
`preflightBase` metrics or responsive density preflight. Shared non-color scales
belong to Standard; current specimens need no new Standard variables. Standard's
theme preflight emits them and rebinds semantic aliases in mode scopes so
palette references resolve against the active mode. Standard must still be
enabled explicitly. On-demand preflight retains referenced role dependencies.
Applications override colors with the existing theme/`@custom` mechanism.
Suppressing preflights suppresses these defaults too.

Checkbox marks use an undelayed 100ms opacity transition rather than a delayed
shape morph. Reduced motion disables it; checked/mixed geometry is unchanged.
Filter options use 150ms opacity/visibility transitions without scale animation;
keyboard focus and reduced motion retain their immediate-state guards.
Swap defaults to 150ms feedback; explicit rotate/scale modifiers retain 300ms
only under `motion-safe`. Reduced motion disables the transitions.

`tab`, `listbox-option`, `fab`, `step-marker`, `file-input`, `rating`, `toggle`
and `pagination-ellipsis` leave text selection to the browser and
consumer; these structural compositions do not impose a drag-only restriction.
`dropzone-content` likewise permits selection; its pointer-transparent text
still sits beneath the native full-area file input.
Swap limits selection suppression to inactive faces, including its mixed and
class-controlled states, so copied inline text retains the current state.
Opacity does not hide content from assistive technology; consumers must still
hide decorative faces and name the controlling input.

`divider--block` uses `height:auto` so native `<hr>` elements can stretch
vertically despite the reset's `height:0`. Divider labels remain single-line
by default; consumers can wrap long labels with `white-space:normal` and
`overflow-wrap:anywhere` on the label element.

`dock` remains fixed at the bottom, with a minimum height of
`calc(4rem + env(safe-area-inset-bottom))` rather than a fixed height. Items
stretch and shrink inline with `gap:1`; icons align at the start and labels
wrap within their items. Consumers reserve
the actual rendered bar height in scrolling page content; palette and this
measurement remain outside the preset.

`hero` layers children in one `minmax(0,1fr)` column; `hero-content` can shrink
and wrap unbroken text. Consumers still choose direction, wrapping media rows,
action sizing and palette.

Repeated-item collections use `avatar-group`, `stat-group`, `kbd-group`,
`tab-group` and `step-group`. These replace the plural collection classes
without aliases. Their layout, individual parts, interaction ownership and
Storybook IDs are unchanged; modifiers use the new group prefix too.

`stat-group` uses `minmax(max-content,1fr)` implicit columns so non-wrapping metrics
cannot overlap neighboring tracks. Direction variants retain this sizing;
bounded groups scroll. Consumers provide focusability, names and focus rings
for keyboard scrolling, and may compose wrapping text or responsive directions.

Commons exposes `reset-fieldset` for zero margins, padding, border width and
logical minimum size. It leaves legend presentation, disabled inheritance,
control state and form submission semantics to native HTML; it is not a value reset.

Wrapped `toggle` state reads only a direct `input:checked`, matching its existing
direct-input focus contract. Nested selected controls cannot activate the outer
track; native self `:checked` and self `aria-checked=true` remain supported.

Commons exposes `icon-crossfade`: non-shrinking, non-interactive flex presentation
with 300ms opacity/filter/scale transitions only under `motion-safe`. It owns no icon
size, stacking, opacity/filter/scale state, palette or runtime attributes. Existing Swap
behavior is unchanged; consuming controls own names and state semantics.

`dropdown-panel--popover` requires `dropdown-panel` on the same element, resets
margin/inset, fixes position and displays a grid only at `:popover-open`.
`dropdown-panel--floating` requires the same base, displays a grid and hides at
`[hidden]`, without owning position. Modes are mutually exclusive; they do not
add palette, anchor placement, runtime positioning, ARIA menus or keyboard models.
The placement-free base and legacy `dropdown-content` behavior remain unchanged.

Sheet composes public `sheet-motion` without changing its default emitted CSS.
The fragment owns only `[open]` opacity/transitions, including starting style and
reduced motion; callers supply layout, translation, native dialog state and backdrop.
`sheet--safe-area` opts a `sheet` into physical four-edge padding of at least 2rem,
raised to the corresponding device safe-area inset. Logical placement is unchanged;
default vertical scroll containment remains supplied by `scroll-y`.

`toolbar`, `toolbar-group`, `toolbar-separator` and `toolbar--vertical` provide
palette-free toolbar geometry. Horizontal roots scroll locally with matching
padding/scroll padding; groups retain
intrinsic widths. Vertical roots stack groups, and only direct separators change
border axes. Nested horizontal toolbars retain their own axis. Consumers own
labels, control state, keyboard navigation and wide-group handling in vertical
layouts; the preset does not imply an ARIA toolbar interaction model.

Avatar exposes `avatar-image` for explicit fill/crop/layering and
`data-avatar-hidden` presentation; existing descendant image styling is unchanged.
`avatar-group--ring` opts direct avatar children into a 2px palette-free outer shadow
ring without borders, hiding/skipping hidden children and mirroring overlap in
RTL. Default `avatar-group` keeps its borders. Count chips reuse `avatar`; loading,
accessible names, palette and size variants remain consumer-owned.

The first Astra reuse increment adds palette-free `focus-ring` with a native
2px keyboard-focus perimeter and 2px offset; `focus-ring--flat` and
`focus-ring--inset` adjust the offset to 0 and -2px. Existing native focus is
never suppressed. `collapse-marker-reset`, `collapse-chevron` and
`collapse-motion` are standalone native-disclosure fragments, independent of
the existing grid-based collapse. Chevron state reads only the direct details
owner. Native height interpolation is capability-gated and motion-safe only.
`field-row` allows long label words to wrap beside fixed controls with
`overflow-wrap:anywhere`; consumers can override this wrapping policy.
`input-shell--grid` extends `input-shell` with three rows and three columns;
one direct input/textarea occupies the centre, while direct `input-affix`
children use explicit `--inline-start`, `--inline-end`, `--block-start` and
`--block-end` placement. It preserves native focus, textarea sizing, direct
ownership and the existing inline-shell defaults. No runtime, palette or new
dependency is introduced. Astra can reuse its already published join, popover
and list-media classes without depending on these unreleased additions.

The next increment adds `tree`, `tree-item`, `tree-disclosure`, `tree-summary`,
`tree-branch`, `tree-row`, `tree-chevron`, `tree-spacer`, `tree-icon` and
`tree-label`. Native lists/details retain semantics and keyboard behavior;
logical branch borders and indentation mirror in RTL. Summary focus remains
native, chevrons read only their direct owner, and long labels wrap. No ARIA
tree controller, palette or selected-state convention is implied.
`select--customizable` is an opt-in modifier on `select`, capability-gated to
`appearance:base-select`, excluded in forced colors and on multiple/size selects.
It styles the native picker and direct options (including optgroup children),
and truncates optional `button > selectedcontent`. Picker height is limited to
`min(20rem, calc(100% - 1rem))` of its anchor-positioning area, not the whole
viewport, retaining native placement fallbacks. Native focus, selection marks,
validation and form behavior are retained; the default select remains unchanged.

`@teacss/preset-official` is an optional catalogue of bare structural
classes such as `hstack`, `card`, and `card-header`. It does not enable
Standard. CSS entries select both explicitly when both vocabularies are used.
Component modifiers use complete descriptive words after `--`, for example
`carousel--vertical`, `sheet--block-start`, and
`popover-content--block-start-inline-end`; Standard's compact direction values
remain specific to atomic utility syntax.
Popover placements keep their requested side and axis-flip fallback, then try
`span-all` if neither fits. This full anchor-grid fallback may overlap the
trigger but keeps the existing viewport caps and scroll behavior.
`modal` uses a shrinkable single grid column and `overflow-wrap:anywhere`.
Its padding is `p:4` below sm and `p:8` from sm; modal-footer's sticky inset,
negative margin and trailing padding match. Footer background and multiline
action-button geometry remain consumer-owned.
`carousel` contains horizontal scrolling; `carousel--vertical` reuses
`scroll-y` for vertical containment and block-axis shrinking.
`range` keeps native appearance and behavior but supplies a 2px solid
`:focus-visible` outline with 2px offset; WebKit's native auto outline was
not visibly painted. Outline color is left to the browser/currentColor;
consumers must provide contrasting, unclipped surroundings. Native vertical
Home/End behavior is not normalized across browsers. Keyboard focus restores
full opacity so focusable ARIA-disabled ranges do not dim the perimeter.
`textarea--autosize` gates `resize:none` behind `supports(field-sizing:content)`
so unsupported browsers retain the base textarea's vertical manual resizing.
`step-content` uses `overflow-wrap:anywhere` to keep long tokens inside their
allocated column instead of introducing horizontal scrolling.
Component families use singular base names. Plural bases are reserved for
compositions that group multiple instances of the singular component.

`frame`, `frame-side`, and `frame-main` replace the former `rail` family without
layout changes or old-name aliases. The sticky side uses `--frame-offset`
(formerly `--rail-offset`, still defaulting to `0px`). Storybook uses
`official-components--frame`.

`site` supplies a vertical shell with a `100svh` minimum height; `site-main`
fills remaining space. Direct `site-section > site-content` pairs align five
tracks (edge gutter, flexible space, bounded content, flexible space, gutter).
Each section has a full-width bottom rule and non-interactive pseudo-element
gutter rules; content pseudo-elements draw its edges without consuming width.
Inherited `--site-content-width` defaults to `80rem`; `--site-gutter` defaults
to `clamp(1rem, calc(18.75vw - 6rem), 3rem)`, capped at 25% of the section.
Consumers keep the content wrapper unpadded and pad its children.
`site-intro` centres content with minimum height 48, gap 5 and padding 6 → 12
at `md`; `site-rule` is an empty full-width band with minimum height 3 and a
bottom rule. These heights use the spacing scale and allow content to grow.
`site-grid > site-cell` defaults to one column with consumer-owned responsive
columns. The grid owns top/start borders and cells own bottom/end borders.
Gapless, unspanned cells share one-pixel seams. A first grid directly in the
section/content pair omits its top border; a last grid overlaps the section's
bottom rule by one pixel. Standalone grids retain their top rule and margins.
Palette (including pseudo-element borders), typography, text breaking and
decorations remain consumer-owned. This adds no aliases or changes to hero,
navbar, footer or frame. The story ID is `official-components--site`.

Tooltip uses `tooltip-content--top`, `tooltip-content--bottom`,
`tooltip-content--inline-start`, and `tooltip-content--inline-end`. These follow
the logical inline axis; the previous `--start`/`--end` tooltip
names no longer generate CSS.

Dropdown, collapse, chat, swap, and side-card modifiers target directly owned
parts. Steps follow `step-group > step > step-row > part`; timelines follow
`timeline > timeline-item > part` (including connecting `hr` elements).
Vertical step connectors use grid centering with no inline offset in either direction.
List content uses `flex:[1_1_12ch]` and `overflow-wrap:anywhere`, retaining growth
while wrapping below adjacent parts when narrow; ordinary utilities override both.
Outer modifiers do not change nested components' layout or state. Directional
decorations and motion use the subject's resolved direction, including self
and nested `dir` overrides.
Filter collapse and reset visibility read only directly owned choices; its
wrapped rows use `gap-row:2`, matching the existing inline spacing step. Ordinary
`gap-row:` utilities override that row spacing without changing collapse behavior. Its
keyboard focus guard reads direct controls. A focused option skips its entrance
transition so its native ring is immediately visible. Wrapped inputs and nested filters
do not drive outer selection. Keep `filter-reset` directly inside `filter`
and `menu-indicator` directly inside `menu-action`; an indicator reads only
its owning action's `aria-checked="true"`, with zero-specificity owner matching.
Table pinning follows directly owned `thead`/`tbody`/`tfoot`, rows and cells;
`table-row` borders affect only direct cells, not an independent nested table.
The table base's descendant typography is unchanged.
Toggle thumb travel follows the actual track width through an inline-size query
container; width/height utilities may resize its definite dimensions while its
zero padding and fixed thumb gaps remain intact. Forced colors restore native
input appearance and preserve an outlined thumb for non-native switches.
Radio dots use absolute, translated centering so odd-sized dots remain visually
concentric with their outer rings. The existing responsive inset, consumer-owned
dot color, checked-state scale, and native forced-colors fallback are preserved.
Custom Checkbox/Radio examples pair system Canvas surfaces with CanvasText
borders/marks in forced colors. This is consumer-owned composition, not a
preset palette or a forced-color-adjust opt-out.
Checkbox marks use a half-spacing-unit inset (2px at the default scale),
keeping the tick clear of the border without changing the 18px/16px frame.
Compound modifier selectors require an equal-specificity utility condition to
override them, such as `flex-direction:column@[.card&]` with `card card--side`.

Commons include `focus-proxy`, which outlines a wrapper when its directly owned
native field matches `:focus-visible` (composed by dropzone, swap and toggle), and
`overlay-bounds`, the shared viewport caps and contained scroll behavior of
dropdown, popover, and tooltip surfaces. Floating labels remain visible in
empty, filled, and disabled states, move without scaling the text, and hide
placeholder text until focus. Palette and positioning policies remain
application-owned.

`calendar` provides month shell/header, table geometry, weekday/cell spacing
and native day-button geometry (36px below `sm`, 32px above at default spacing).
It does not compose the data-table shortcut. Date math, locale, selection,
today styling, limits, form values and any ARIA grid keyboard model remain
consumer-owned; native focus and disabled states are preserved.

`choice-marker` in commons/control reserves an in-flow 16px icon slot, revealed
only by its direct parent's `aria-current="true"`, with a reduced-motion-safe
opacity transition. State, icon and palette stay consumer-owned; it does not
replace the absolutely positioned, `aria-checked`-driven `menu-indicator`.

`color-input` provides the native color input shell (36px/32px at default
spacing below/above `sm`) with separate WebKit and Gecko swatch styling.
Native appearance, focus and picker semantics remain intact; consumers own
labels, values and surface colors. Existing input defaults are unchanged.

Code mockups support `mockup-code > mockup-code-header + mockup-code-body`.
The header wraps and follows the surrounding direction; the LTR body scrolls
independently. Direct `pre > code` rows share the longest line's width and a
3ch prefix column, including rows without `data-prefix`. The compact header
uses a minimum height and wrapping, including long language labels. Legacy direct `pre`
children retain root scrolling. Consumers label and focus-enable the body,
preserve its focus outline, and supply colors and working actions.

Rating choices use 80% unselected opacity and full focus opacity; native rating
inputs restore their native appearance in forced colors. Consumers keep the
control's focus perimeter unclipped and supply a non-color score cue. Common
transition helpers disable transitions under reduced motion. Prose restores
disc/decimal list markers and link underlines after preflight, and covers all
headings, description lists, code, figures/media, rules and tables with
zero-specificity semantic descendants. The `prose` root retains its theme-based
type scale, 65ch logical reading measure and inline centering.
All Prose headings use unitless 1.4 leading for multiline reading; utility
overrides retain their existing precedence.
Headings retain balanced wrapping; the root does not impose `text-wrap:pretty`
on long-form body content. Consumers can opt into that utility explicitly.
Standalone `prose-hans` and `prose-hant` include that baseline plus SC/TC font
stacks and glyph preferences, Han spacing, punctuation, line breaking,
justification, ruby placement and a 36em inline measure. All three roots use
`overflow-wrap:anywhere` to keep mixed-script min-content widths shrinkable,
including tables under enlarged text. Writing direction is
composed with ordinary utilities; Chinese code blocks stay horizontal and
retain separating physical margins across orthogonal flows. Colors remain
consumer-owned. Conditions attach to the prose scope; pseudo-element scopes
emit no CSS. `data-teacss-article-exclude` prevents descendant styling of the
entire subtree, without resetting inherited typography. The preset uses a
private rule for the ordered descendant output; programmatic catalogue
customization must preserve the complete preset, not only its shortcut array.

The separate Articles preset, its factory/facade and `article:*` utilities are
retired in favor of the prose family in Official. Existing published versions
remain untouched; the current workspace publishes no Articles package.

### Icons

`@teacss/preset-icons` generates CSS masks or backgrounds with no runtime
script. `lucide`, `carbon`, `flagpack`, and `crypto` are bundled and
loaded on demand. Other collections require programmatic `collections`
configuration. Tokens use
`icon:<collection>-<icon-name>[?mask|?bg|?auto]`; canonical kebab-case names
and their camelCase spelling resolve.

## Package boundaries

| Layer    | Packages                                                                                                                  | Responsibility                                                                              |
| -------- | ------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Engine   | `@teacss/core`, `@teacss/config`, `@teacss/runtime`, `@teacss/autocomplete`, `@teacss/rule-helpers`                       | Parsing, generation, configuration, integration state, completion, and shared rule helpers. |
| Classes  | `@teacss/classes`                                                                                                         | Class joining, recipes, conflict resolution, and merge plugins.                             |
| Presets  | `@teacss/preset-*`                                                                                                        | Official vocabularies.                                                                      |
| Adapters | `@teacss/directives`, `@teacss/vite`, `@teacss/postcss`, `@teacss/rsbuild`, `@teacss/astro`, `@teacss/bun`, `@teacss/cli` | CSS transformation and build integration.                                                   |
| Tools    | `@teacss/inspector`, `@teacss/language-service`, `@teacss/language-server`, `@teacss/vscode`                              | Inspection and editor intelligence.                                                         |
| Facade   | `teacss`                                                                                                                  | Application `cn`, `recipe`, `omitAttributes`, constants, Core, and preset subpaths.         |

Applications install and import their scoped build adapter directly. The
`teacss` facade does not pull in unused hosts or export adapter subpaths. The
CLI remains a separate package. Standard vocabulary is never hard-coded into
Core.

## Runtime classes

### `cn`

`cn` joins class values and resolves conflicts by token shape, not by asking
the generator whether values are valid:

```ts
import { cn } from "teacss";

cn("p:4 d:flex", "p:8"); // "d:flex p:8"
cn("p:4", "p:invalid"); // "p:invalid"
```

Only tokens with the same ordered condition sequence conflict. Importance,
coverage, composite-family semantics, and preset merge plugins determine which
token survives. Invalid winning values are not replaced by earlier valid ones.
Survivors retain authored order.

Standard and Icons expose independent merge plugins; the facade `cn` composes
both. Custom vocabularies use `createMerger()`. Theme variants form one
isolated conflict family and canonical icons share one icon footprint.

### `recipe`

The facade `recipe` is created from the exact official `cn`. A string
`className` defines a single-element recipe:

```ts
const badge = recipe({
  className: "d:inline-flex p:2",
  variants: {
    tone: {
      neutral: "bg-color:gray-100",
      accent: "bg-color:blue-500 text-color:white",
    },
  },
  defaultVariants: { tone: "neutral" },
});
```

A non-empty `className` object defines named classes. Multi-element variants
target those names, and a compound either supplies a target map or broadcasts
one string through `classKeys`. `root` has no special meaning.

Recipe calls select shared variants. A single-element call may append caller
`className`; a multi-element call returns named resolvers, and caller classes
belong on the selected resolver. Resolver-local selections do not mutate
siblings or future calls.

Definitions may extend a parent created by the same reciper. Children inherit
mode, variants, compounds, defaults, and named classes; they cannot switch
between single- and multi-element modes. Extension identity depends on the
exact loaded reciper provider, so recipe libraries peer-depend on and
externalize it.

Boolean-capable variants accept declared `"true"` or `"false"` choices.
`null` disables a selection; omission uses the applicable default or captured
selection. Responsive behavior remains in static suffix conditions, not recipe
objects.

Each recipe exposes a frozen `config` snapshot with anatomy, choices,
defaults, and compound count. `VariantProps` extracts selections;
`ClassProp` adds caller classes. `omitAttributes` removes owned HTML
attributes case-insensitively without mutating the input.

`@teacss/classes` exports `createReciper({ merge })`, not a pre-bound recipe.
Integrations own and export their bound reciper.

## Integrations and tooling

All adapters share the same CSS entry, runtime, generator, and directive
semantics. Explicit `@source` is authoritative; implicit discovery skips
dependencies and common build output.

Rsbuild scans and watches the resolved source graph, including rebased
directives from unconditional local CSS imports. Import-only configuration
also supplies its `@apply` generator. Its `contents` option replaces scanning
on both programmatic and CSS-entry paths, including an explicit empty array.
Its optimizer and default host CSS processing preserve native `:dir()` rather
than approximating direction with language. Directional styles therefore require
native `:dir()` support; custom host CSS options must preserve that exclusion.

Vite, PostCSS, Rsbuild, Astro, Bun, and CLI integrations track source and
configuration changes through their host systems. Generated CSS is finalized
after module collection and passes through the host's normal CSS transformation
path. Watch sessions retain the last valid state and clean up removed
dependencies.

Editor intelligence flows through autocomplete, the language service, the
stdio language server, and VS Code. It includes completion, hover, semantic
tokens, color previews, references, class normalization, unmatched-token fixes,
and project status. Features use the nearest active entry and its `@source`
graph. The extension activates only in trusted workspaces because configuration
may execute local code.
The VSIX bundles Jiti's static transformer entry so local JavaScript and
TypeScript presets work without a workspace-installed transformer asset.
Reference aliases compare complete selector atoms: longer class names and
class-shaped attribute text are not treated as occurrences of the subject token.

The CLI requires `--preset standard` when no CSS entry selects a vocabulary.
An empty source-transform result remains empty during extraction and is written
back only when rewriting is enabled.
`--check` reports the resolved entry, presets, sources, rules, and shortcuts
without generating CSS.

## Quality gate

`bun run verify` is the local and release gate. It covers dependency policy,
lint, TypeScript, dependency-ordered builds, recipe declarations, release
preparation, package tarballs, examples, and tests.

Generated vocabulary, syntax segments, navigation, and Skill indexes are
checked separately by `bun run check:generated` and by their focused contract
tests. Public packages must build a `dist`, and packed manifests must contain
resolved workspace ranges and correct executable modes.
