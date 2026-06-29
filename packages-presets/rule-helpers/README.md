# @teacss/rule-helpers

Framework-neutral helpers for writing TeaCSS presets and directive transforms.
Used by `@teacss/preset-standard`, `@teacss/directives`, and PostCSS-related
integration code.

```ts
import {
  createValueHandler,
  parseCssColor,
  transformThemeFn,
} from "@teacss/rule-helpers";
```

## Main Exports

| Area | Exports |
| --- | --- |
| Color parsing | `parseCssColor`, `colorToString`, `hex2rgba`, `cssNamedColors` |
| Value handlers | `createValueHandler`, `ValueHandler`, `ValueHandlerCallback` |
| Bracket parsing | `getBracket`, `getStringComponent`, `getStringComponents` |
| Theme functions | `themeFnRE`, `hasThemeFn`, `transformThemeFn`, `transformThemeString` |
| Icon functions | `hasIconFn` |
| CSS properties | `defineProperty` |
| Pseudo variants | `PseudoClasses`, `createPseudoClassesAndElements`, `createTaggedPseudoClasses` |
| Variant helpers | `variantMatcher`, `variantParentMatcher`, `variantGetBracket`, `variantGetParameter` |
| Constants | `globalKeywords` |

## Value Handlers

`createValueHandler` builds a chainable parser. Each named handler tries to
resolve a value and returns `undefined` when it cannot.

```ts
const h = createValueHandler({
  rem: (value) => /^\d+$/.test(value) ? `${value}rem` : undefined,
  raw: (value) => value,
});

h.rem.raw("4");
```

## Directive Helpers

`transformThemeFn` and related helpers resolve `theme(...)`, `icon(...)`, and
breakpoint helpers for build integrations. They are intentionally small and have
no framework dependency.

## Variant Helpers

Pseudo and variant helpers provide the shared vocabulary used by
`preset-standard`. Use them when a preset needs behavior compatible with the
standard condition axis.
