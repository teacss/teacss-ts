# @teacss/rule-helpers

Reusable builders and value parsers for TeaCSS preset authors.

This package provides framework-neutral building blocks. The calling preset
still owns public prefixes, scales, aliases, theme shape, and registration.

## Entry points

| Import                                  | Contents                                                                         |
| --------------------------------------- | -------------------------------------------------------------------------------- |
| `@teacss/rule-helpers`                  | Rule builders, theme helpers, identifiers, arbitrary values, and handler chains. |
| `@teacss/rule-helpers/value-resolvers`  | Theme, keyword, number, time, variable, and opacity resolvers.                   |
| `@teacss/rule-helpers/css-syntax`       | Top-level CSS value scanning and splitting.                                      |
| `@teacss/rule-helpers/css-value-syntax` | CSS value validation and numeric-function inference.                             |
| `@teacss/rule-helpers/constants`        | Shared constants.                                                                |

```ts
import {
  createValueHandler,
  getOwn,
  h,
  makeArbitraryValueRule,
  makeGlobalRules,
  makeShorthandRules,
  makeStaticRules,
  routeGlobalKeywordsToExactRules,
} from "@teacss/rule-helpers";
```

`makeShorthandRules` currently produces bare primitive-layer rules. These are
included in the [pending naming migration](../../docs/specs/bare-names-shortcuts-only.md);
new bare names belong in `shortcuts`. Use `makeGlobalRules` for enumerations
with CSS-wide keywords, and
`routeGlobalKeywordsToExactRules` before appending user rules so broad
fallbacks cannot shadow exact keyword rules.

`h` is a first-match handler chain for bracket values, variables, global
keywords, numbers, percentages, lengths, times, identifiers, colors, and URLs.
Use `makeArbitraryValueRule` for dynamic bracket and variable fallbacks.

`getOwn(record, key)` reads configured own properties, including names such as
`constructor`, while ignoring inherited values. Reuse the exported CSS
identifier and grammar helpers instead of maintaining partial validators.

This package does not choose vocabulary or run generation.

Pre-1.0. Helper behavior remains preset-oriented.
