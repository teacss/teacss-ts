# Coverage and composition in Classes

Status: design research grounded in TeaCSS 0.6.0. The observations below describe
shipped code; the proposed model and acceptance criteria are inputs to a future
specification, not implemented behavior or an approved public API.

For runtime specialization and API simplification, see the
[fixed-engine performance discussion](classes-fixed-engine-performance.md).

The aim is to replace growing lists of pair exceptions with explicit rules for
which effects survive. Start with the [current contract](../proposals/v00-teacss.md#runtime-classes)
for supported usage. This document explains the constraints a replacement must
handle.

## Current mechanism and its limits

The generic engine operates on occurrences, each with a raw token, ordered
conditions, importance, and a footprint of string atoms. Its pipeline is:

```text
class values -> group expansion -> token transforms -> classification
             -> sequence finalizers -> pair resolution -> survivor string
```

Under default `precise` policy, a stronger token can delete a weaker token only
when it covers the weaker token's entire footprint. Equal importance uses input
order; different importance favors the important token. Partial intersections
keep both. `symmetric` deliberately permits deleting partially covered tokens
at equal importance. The engine never splits a token into residual utilities.

Coverage is pairwise. This generic example isolates the limitation without
depending on Standard's directional metadata:

```ts
import { createMerger } from "@teacss/classes";

const merge = createMerger({
  conflicts: {
    keywords: {},
    overlaps: { box: ["x", "y"], x: "x", y: "y" },
  },
});

merge("box:1", "x:2", "y:3"); // "box:1 x:2 y:3"
```

The last two occurrences jointly cover `box`, but neither pair proves complete
coverage. Standard also retains `p:1` in
`cn("p:1", "p-x:2", "p-y:3", "p-a:4", "p-c:5")`.

Standard adds dynamic footprints, scoped pair resolvers, and a sequence
finalizer for filter, backdrop-filter, scrollbar-color, and shadow. Other
families, including transforms and border-spacing, use pair rules without that
finalizer. All these policies currently live in one preset merge module.

| Relationship | Current example | Meaning |
| --- | --- | --- |
| Directional containment | `cn("p-x:2", "p:4")` → `"p:4"`; reverse order keeps both | Coverage has a direction. |
| Partial important override | `cn("p:2", "p-x:4!")` keeps both | Importance does not widen the effects of a token. |
| Unresolved logical mapping | `cn("p-x:2", "p-s:4")` keeps both | Physical and logical edges cannot be equated without environment information. |
| Independent composer inputs | `cn("blur:2", "brightness:50")` keeps both | Both emit `filter`, but supply different inputs to its composed value. |
| Whole-property switch | `filter:none` versus `blur:2` | A direct property value and a composer compete for an output surface. |
| Activation/reset | `g-5:none` versus gradient stop fields | Enabling a stop and writing its color/position are different effects. |
| Multiple active sources | `mask-g-linear:on` plus `mask-g-radial:on` | Both generated layers can survive; raw `mask-image` switches the source. |
| Semantic exclusivity | canonical icon shapes | A shared family can represent user intent beyond a CSS property name. |
| Opaque input | `icon:carbon-sun` plus noncanonical `icon:carbon` | An opaque token survives except for an identical raw duplicate. |

The pair engine compares equal **ordered** condition sequences. Its plugin
protocol is more permissive: token transforms and finalizers see the whole
sequence, and custom resolvers can replace the default decision. A family label
only scopes a resolver after an intersection has already been found. Generic
unknown tokens still merge by prefix; opacity requires an explicit classification.

## Establish the semantic target first

Three different questions must not share one oracle:

1. **Authored override intent:** which class contributions should a caller
   replace when it appends a token? This is the present merger's main policy.
2. **Generation validity:** does a token produce CSS under the enabled presets
   and configuration? Core and the presets decide this.
3. **Rendered behavior:** what happens under the actual selector, layer, DOM,
   direction, writing mode, variables, and browser capabilities?

`cn("p:4", "p:invalid")` returns `"p:invalid"`. Class order also differs from
Core's generated rule order. Therefore the present merger is not a general
CSS-equivalence optimizer for its unmerged input.

A replacement needs an explicit reference interpretation of the authored
sequence. Its deletion rules should preserve that interpretation. Rendered
equivalence is an additional claim requiring generator and browser evidence;
it cannot be inferred from matching today's returned strings.

## General coverage rules

### Compare effects in a known scope

A useful comparison domain includes the condition context, target element or
owned part, and effect channel. `space-x` styles children while a margin
utility styles the subject; a common CSS property name does not make their
effects interchangeable.

Keep exact ordered conditions as the conservative default. Only canonicalize
conditions after proving that the transformation preserves selector roles and
order. Different condition strings can overlap in the browser without being
safe to merge globally.

### Require complete replacement, including resets

Intersection identifies candidates. Deletion requires all contributions of the
removed occurrence to be accounted for. Native shorthands can reset properties
not visibly named in their values: Standard's `border` footprint includes the
five `border-image-*` components. These reset effects belong in the model.

For independent writes with fixed footprints, a simple rule is sufficient. If
every effect of token `t` has a stronger surviving writer, `t` can be deleted:

```text
effects(t) ⊆ union(effects(u) that outrank t in the same comparison domain)
```

This formula assumes independent writes, known scope, valid effect metadata,
and no remaining read, activation, or reset obligation. It is not sufficient
for every CSS utility. Keeping whole tokens until all their effects are covered
avoids synthesizing new public utility spellings.

### Separate alias relationships from independent effects

Physical `x/y` means horizontal/vertical; logical `a/c` means inline/block.
Standard's root padding footprint lists eight physical/logical conflict atoms,
but these are not eight independent CSS edges. Simply taking a union of the
existing atom arrays would preserve that modeling limitation.

A next model should distinguish actual writes from aliases whose mapping
depends on direction or writing mode. Without that context, prove coverage for
every supported mapping or retain the token. Do not assume `p-s` means left.

### Rank each effect before deleting an occurrence

An important narrow token cannot delete unrelated ordinary effects of a broad
token. Decide winners per effect, then delete the original token only when it
has no remaining contribution. A collection of normal tokens also cannot
replace an important effect merely because their footprints form a union.

Priority belongs to effects, not necessarily to one token-wide rank. For
example, `border-g:linear` emits its default `border-image-slice:1` in the
primitive layer, and can coexist with an explicit slice utility. Distinguish
defaults from explicit writes. A claim about rendered equivalence must account
for actual declaration priorities, including layers and importance.

For fixed footprints and the generic precise priority rule, full dominance is
transitive: a replacement that fully dominates a covering token also covers
its dependants. Preset resolvers can break this property. Any optimization
relying on transitivity must state which policies satisfy it.

### Model composition as dependencies and state changes

Filter components write private input variables and each emits a `filter`
declaration that reads the shared chain. Shadow layers, gradient stops, and
generated masks have similar dependencies with different activation rules.
Merging solely by emitted property names would delete useful components;
merging solely by private slots misses whole-property replacement.

Use explicit concepts for ordinary writes, composer inputs/reads, activation,
and reset or source switching. These are analysis concepts, not proposed API
fields. A reset boundary is a sequence effect even if its class is absent from
the final output. Preserve occurrence identity until sequence analysis is done;
deduplicating names early can erase the position of the relevant reset.

### Keep deletion evidence valid

Each deletion needs either a surviving replacement or an explicit sequence rule
that records its effect. In the current pair pass, an occurrence already marked
for deletion still influences later comparisons. In contrast, a finalizer drop
removes the occurrence from pair analysis entirely. Changing the loop to skip
all dropped tokens would change behavior.

A cleaner replacement should represent reset effects explicitly and keep
replacement dependencies valid as winners change. Recompute affected coverage
or retain a proof that the replacement chain is complete. A deleted pair
participant should not be the hidden mechanism for remembering a reset.

## A survivor string is not a composable state

Both directions of pre-merging fail with the public `teacss` merger:

```ts
import { cn } from "teacss";

cn("filter:none!", "brightness:50", "blur:2!");
// "brightness:50 blur:2!"
cn(cn("filter:none!", "brightness:50"), "blur:2!");
// "blur:2!"

cn("blur:2", "filter:none", "brightness:50");
// "brightness:50"
cn("blur:2", cn("filter:none", "brightness:50"));
// "blur:2 brightness:50"
```

In the first case an important whole-property barrier temporarily suppresses
brightness. A later important component removes the barrier; brightness after
the barrier becomes relevant again. The intermediate string already discarded
it. In the second case the intermediate string discards the reset that would
have removed the earlier blur.

This is an information limit, not just a traversal defect. `cn(A, B)` and
`cn(A)` can return the same string, while appending `C` to their original
sequences requires different results. A deterministic function receiving only
that string and `C` cannot recover which sequence produced it.

Choose the contract explicitly:

| Goal | Required approach |
| --- | --- |
| Preserve current sequence semantics and string output | Merge original fragments once; do not promise arbitrary nested equivalence. |
| Preserve those semantics and support incremental composition | Carry sufficient structured state or original events until final string serialization. |
| Allow arbitrary composition of survivor strings | Redesign the semantics so discarded effects can never become relevant to later context; document resulting behavior changes. |

The recommended starting point is one final merge over original fragments,
using an internal effect/state representation. Keep `recipe`'s existing
fragment retention through extension. Add a public structured composition
mechanism only if a concrete consumer requires incremental composition.

## Candidate implementation direction

Use a small reference evaluator before replacing the optimized engine:

1. Normalize class values and groups without semantic deletion.
2. Classify each occurrence into scope, priority, effects, and family operations.
   Keep vocabulary in presets and opaque handling explicit.
3. Evaluate reset/activation boundaries and composer dependencies in sequence.
4. For independent effects, compute surviving writers and joint coverage;
   retain an occurrence while any effective contribution remains.
5. Serialize retained original tokens in stable order. Keep the semantic state
   available internally until serialization is final.

Generate merge metadata from the same authored semantic descriptions used by
rules where practical. Do not infer it solely from CSS declaration keys: target
selectors, shorthand resets, layers, private inputs, and activation would be
lost. A shared description should remain lightweight enough for the runtime
merger to operate without generating CSS.

Use separate operations for the families that differ today. For example:

```ts
cn("filter:none!", "brightness:50", "blur:2!");
// "brightness:50 blur:2!"
cn("transform:none!", "rotate-x:30", "skew-x:4!");
// "skew-x:4!"
cn("translate:none!", "translate-x:1", "translate-y:2!");
// "translate-y:2!"
cn("border-spacing:3!", "border-spacing-x:1", "border-spacing-y:2!");
// "border-spacing-y:2!"
```

Investigate whether these differences follow the intended family semantics
before unifying them. Similar syntax is not evidence of interchangeable reset
behavior. Decide the invalid-value policy and exact compatibility boundary in
the future spec as well; shape-only classification cannot prove value validity.

## Acceptance criteria for the next specification

| Property | Evidence or test to require |
| --- | --- |
| Complete coverage | Broad/narrow pairs in both orders; broad token retained after partial important override. |
| Joint coverage | Generic `box/x/y` example, then physical/logical spacing with explicitly modeled aliases. |
| Scope isolation | Ordered conditions, child versus subject targets, nested direction and writing modes. |
| Composition | Independent filter/shadow slots survive; raw-property switches, activation, and reset effects are explicit. |
| Sequence identity | Duplicate barriers at different positions; components before and after each boundary. |
| Final normalization | Test idempotence `M(M(x)) = M(x)` for the supported built-in policies; do not assume arbitrary plugins satisfy it. |
| Partition behavior | Keep both nested counterexamples above; require equivalence only for the state/API contract that actually supports it. |
| Unknown input | Bare classes, colon-shaped unknowns, invalid values, opaque icon shapes, and external shortcuts. |
| Recipe behavior | Preserve raw fragments, order of base/variant/compound/caller inputs, and exact reciper identity. |
| Optimization equivalence | Simple evaluator versus cached, indexed, and fast paths; supported plugin order and repeated calls. |

Retain existing output tests as compatibility evidence. Add independent
semantic cases from generated declarations and targeted browser fixtures where
rendering is the claim. The vocabulary merge audit is useful but not a complete
CSS oracle: it uses selected containment families and explicit sequence cases.
Passing the present baseline does not prove a new coverage model correct.

Do not require commutativity: authored override order is intentional. Do not
equate repeat-call determinism with idempotence or partition independence.
Measure performance with the existing merger and recipe benchmarks only after
the reference semantics and compatibility decisions are clear.

## Implementation evidence

- [Generic merger](../../packages-engine/classes/src/merge.ts):
  `classifyOccurrence`, `runFinalizers`, `defaultVerdict`, `resolvePairs`, and
  `createMerger`; [tests](../../packages-engine/classes/src/merge.test.ts)
  cover coverage, hook protocol, snapshots, and pair traversal.
- [Standard policy](../../packages-presets/preset-standard/src/merge.ts):
  footprints, dynamic groups, family resolvers, and `finalizeStandardOccurrences`;
  [tests](../../packages-presets/preset-standard/src/merge.test.ts) cover barriers
  and important composite components.
- [Directional mappings](../../packages-presets/preset-standard/src/helpers/mappings.ts),
  [filter rules](../../packages-presets/preset-standard/src/rules/filters.ts),
  [shadow rules](../../packages-presets/preset-standard/src/rules/shadows.ts),
  [gradient rules](../../packages-presets/preset-standard/src/rules/gradients.ts),
  and [spacing tests](../../packages-presets/preset-standard/src/rules/spacing.test.ts)
  establish effects beyond token names and input order.
- [Icons policy](../../packages-presets/preset-icons/src/merge.ts) distinguishes
  canonical shapes from opaque occurrences.
- [Recipe implementation](../../packages-engine/classes/src/recipe.ts):
  `compileClassName`, fragment cloning, and `resolveSlotStyle` retain inputs until
  one final merge; [facade](../../packages-integrations/teacss/src/index.ts)
  binds the official merger and reciper.
- [Vocabulary audit](../../scripts/vocab-merge-audit.mjs) and
  [merger benchmarks](../../packages-engine/classes/bench/merge.bench.ts) provide
  compatibility and performance tools with different purposes.
