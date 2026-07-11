# @teacss/rule-helpers

**Helpers for writing TeaCSS presets and directive transforms.**

This package provides value parsers, bracket helpers, CSS color utilities,
theme-function transforms, pseudo/variant helpers, and shared constants used by
the standard preset.

## Usage

```ts
import {
  createValueHandler,
  cssLengthUnits,
  getBracket,
  h,
  makeShorthandRules,
  makeStaticRules,
  parseCssColor,
  transformThemeFn,
  valueHandlers,
} from "@teacss/rule-helpers";
```

Use these helpers when a preset needs behavior compatible with TeaCSS's standard
value and condition model. Use `makeShorthandRules` for bare shorthand rules
that should emit in TeaCSS's primitives layer by default, e.g.
`makeShorthandRules("outline", DEFAULT_OUTLINE)`.

Use the chainable `h` parser when a value may take several forms. The first
matching handler wins, for example `h.bracket.cssvar.global.positiveInteger(value)`.
`valueHandlers` exposes the same parsers individually. Common CSS value types
include `alpha`, `integer`, `positiveInteger`, `customIdent`, and `url`, alongside
the existing bracket, variable, global-keyword, number, percentage, length, and
time handlers.

## Status

Pre-1.0. Helper behavior is kept framework-neutral and preset-oriented.
