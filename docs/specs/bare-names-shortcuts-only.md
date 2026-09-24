# Bare names belong to shortcuts

Status: pending implementation. The naming policy is approved; this file records
the current exceptions and work remaining. New spellings are not approved or
implemented unless explicitly identified below as existing syntax.

## Requirements

- Reserve bare names for shortcuts. Atomic rules use `property:value`, including
  activation, toggle, and default-value behavior.
- Judge ownership by registration through `shortcuts` / `@shortcut`, not by the
  number of declarations or the CSS layer. A rule in `primitives` is still a rule.
- Standard continues to own no shortcuts. Do not satisfy the policy by moving
  its bare rules into a Standard shortcut catalogue.
- A bare name is the token body without a top-level colon; `!` and suffix
  conditions do not change its ownership. Parser `keyword` is a lexical flag.
- Preserve existing behavior until each migration is implemented and verified.
  Document exact old/new spellings before changing public vocabulary.

## Pending rule migrations

The Standard rule registry contains **9 fixed bare names and one dynamic family**.
All are ordinary rules, not shortcuts.

| Pending item | Current implementation | Required treatment |
| --- | --- | --- |
| `divide-x`, `divide-y` | [dividers](../../packages-presets/preset-standard/src/rules/dividers.ts), `divideWidth` and `/^divide-([xy])$/` | Existing `divide-x-width:1` / `divide-y-width:1` emit the same declarations apart from selector names. Migrate call sites and retire the bare aliases. Preserve child targeting, conditions, importance, and merge behavior. |
| `space-x-reverse`, `space-y-reverse`, `space-a-reverse`, `space-c-reverse` | [spacing](../../packages-presets/preset-standard/src/rules/spacing.ts), `handlerSpaceReverse` | Define an explicit colon form for the reverse state. Preserve physical/logical axes, private variable registration, and interaction with `space-*:<size>`. No public colon switch exists today; `space-x:reverse` is not its replacement. |
| `mask-g-linear`, `mask-g-radial`, `mask-g-conic` | [gradients](../../packages-presets/preset-standard/src/rules/gradients.ts), additive mask activators | Define colon forms for independent layer activation. Keep additive layers, fixed output order, `intersect`, and family overrides. Existing `mask-g:linear` / `mask-g:radial` / `mask-g:conic` select a single layer and are not equivalent replacements. |
| `theme-<name>` | [theme rule](../../packages-presets/preset-standard/src/rules/themes.ts) and [theme preflight](../../packages-presets/preset-standard/src/preflights/theme.ts) | Define a colon form and migrate the complete activation path. The rule emits `--T-theme`; actual variables are scoped by the preflight's `.theme-<name>` selectors. Updating only the matcher would break themes. Preserve declared-name checks, nested variants/modes, and on-demand variables. |

For theme names, the current matcher accepts
`[a-z][a-z0-9]*(?:-[a-z0-9]+)*` and requires a declared variant. New syntax must
account for escaped selectors and configuration-derived completion.

### Coupled implementation work

- [ ] Update [Standard merge metadata and resolvers](../../packages-presets/preset-standard/src/merge.ts):
  divide keyword footprints, reverse flags, additive mask families, and theme
  classification. Keep partial coverage, importance, and condition behavior.
- [ ] Update [entry configuration](../../packages-engine/config/src/resolveEntryConfig.ts),
  which builds concrete `theme-(<names>)` completion templates, alongside theme
  preflight selectors and theme type documentation.
- [ ] Update rule tests for [dividers](../../packages-presets/preset-standard/src/rules/dividers.test.ts),
  [spacing](../../packages-presets/preset-standard/src/rules/spacing.test.ts),
  [gradients](../../packages-presets/preset-standard/src/rules/gradients.test.ts),
  and [themes](../../packages-presets/preset-standard/src/rules/themes.test.ts),
  plus merge, configuration, and preflight tests.

## Pending selector-marker decisions

The following framework-defined bare classes are also not shortcuts. They are
consumed by selectors, rather than matched as standalone utility rules, so they
are not included in the nine fixed names counted above. Their public representation must
be settled explicitly; do not silently treat them as naming-policy exceptions.

| Marker | Consumer | Work to resolve |
| --- | --- | --- |
| `dark`, `light`, configured `<mode>` | [mode selectors](../../packages-presets/preset-standard/src/conditions/media.ts), `modeSelector`, and theme preflight | Decide the public mode trigger representation and preserve nested mode/variant behavior. `modeSelectors` already allows custom selectors for dark/light; other programmatic modes default to `.<mode>`. A custom mode does not automatically create an `@<mode>` condition. |
| `group`, `peer`, `group/<name>`, `peer/<name>` | [relational conditions](../../packages-presets/preset-standard/src/conditions/relational.ts) | Decide how ancestor/sibling markers fit the policy, including named instances and selector escaping. Preserve relation direction and state conditions. |

Application-owned CSS classes, element names, CSS value keywords, and suffix
condition names are not standalone TeaCSS utility declarations. The naming
policy does not by itself rename arbitrary selectors in application CSS.

## Pending authoring and enforcement work

- [ ] Review [rule builders](../../packages-engine/rule-helpers/src/static-rule-builders.ts):
  `makeShorthandRules` creates ordinary bare rules; `makeStaticRules` can do so
  through `false` prefixes or empty enum values. `makeGlobalRules` delegates to
  the same builder and inherits these paths. Decide their replacement or validation
  contract and update exports, types, examples, and tests together.
- [ ] Define enforcement for static and dynamic custom rules, including third-party
  presets. Core currently accepts bare rule keys. Checking parser `keyword` alone
  would also reject valid shortcuts; matching must retain ownership information.
- [ ] Review [parser](../../packages-engine/core/src/token.ts) and
  [syntax-highlighter](../../packages-integrations/language-service/src/utils/tokenSegments.ts)
  examples that use `relative`, `sticky`, `truncate`, or `flex` as bare rules.
  Generic lexical fixtures can remain vocabulary-neutral; user-facing examples
  must not imply Standard supports them.
- [ ] Add a vocabulary/ownership gate that covers resolved rules, configuration-derived
  names, and shortcuts. A list of known bare strings alone cannot catch new dynamic
  rules. The existing vocabulary `bare: true` flag means a complete token entry;
  entries such as `$gap:1rem` contain a colon and are not bare names.

## Documentation and tooling migration checklist

- [ ] Update the [current contract](../proposals/v00-teacss.md), Standard package
  README, and published Skill references together: syntax, Standard exceptions,
  setup/themes, composition/masks, classes, conditions, design, and patterns.
  Keep the Skill self-contained and describe only shipped replacement forms.
- [ ] Update [authored vocabulary](../../stories/standard/_vocab/categories.ts),
  rule autocomplete, [autocomplete checks](../../scripts/preset-autocomplete.test.mjs),
  and [Skill contract checks](../../scripts/teacss-skill-references.test.mjs),
  including the current bare-token allowlist. Regenerate vocabulary tables and
  property references from their owners rather than editing generated output.
- [ ] Update Storybook's spacing, gradients, dividers, theme demos and syntax
  examples; review generated snippets and the standalone highlighting preview.
- [ ] Replace old usage in tests, examples, safelists, shortcut bodies, and docs
  only after the corresponding replacement works. Preserve negative tests for
  retired spellings and any deliberately supported generic parser fixtures.

## Audit boundaries

- Official's 362 public bare entries are registered shortcuts, including
  `prose` / `prose-hans` / `prose-hant`. Its only ordinary rule is the colon form
  `prose-content:(base|hans|hant)`. No Official bare-rule migration was found.
- Icons use `icon:<collection>-<name>` and have no bare rule family.
- Compile-class's generated `css-*` names are inserted into Core `shortcuts`.
  They satisfy the ownership requirement.
- Prose exclusion uses the `data-teacss-article-exclude` attribute; `not-prose`
  is unsupported. It is not another bare marker to migrate.
- Bare `rule` and `block-step` emit no CSS and are not runtime migration items.

The inventory was checked against all 38 Standard rule groups and the resolved
rule/shortcut registries. Declaration comparisons confirmed the existing divide
replacement and the non-equivalence of single-layer and additive mask forms.

## Acceptance criteria

1. Every public standalone bare generated token is owned by a shortcut;
   all four Standard rule families have shipped replacements or been removed.
2. Selector-marker representation and authoring-helper enforcement are resolved
   explicitly, with no undocumented bare-name behavior introduced.
3. Positive generation, negative retired-name tests, completion, diagnostics,
   merging, and suffix/importance combinations agree on the new vocabulary.
4. Browser fixtures preserve sibling direction, additive mask composition, and
   nested/on-demand themes; changed semantics are documented explicitly.
5. Generated references and local links pass; `bun run verify` passes. Fold the
   implemented contract into v00 and remove this checklist once completed.
