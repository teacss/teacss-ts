# @teacss/rule-helpers

Helpers for authoring TeaCSS preset rules. The shared, framework-agnostic value
layer used by [`@teacss/preset-standard`](../preset-standard) and the
build integrations:

- **value/color parsing** — `parseCssColor`, `colorToString`, `cssNamedColors`,
  `getBracket`, `getStringComponent(s)`
- **CSS-function resolution** — `transformThemeFn` / `transformThemeString`
  (`theme()`), `hasIconFn` (`icon()`), `calcMaxWidthBySize` (`@screen`)
- **rule authoring** — `createValueHandler`, `globalKeywords`, pseudo/variant
  matchers (`variantMatcher`, `createPseudoClassesAndElements`, …)

```ts
import { createValueHandler, parseCssColor } from "@teacss/rule-helpers";
```
