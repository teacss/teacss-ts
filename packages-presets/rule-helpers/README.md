# @teacss/rule-helpers

**Helpers for writing TeaCSS presets and directive transforms.**

This package provides value parsers, bracket helpers, CSS color utilities,
theme-function transforms, and shared constants used by the standard preset.

Property-side pseudo and variant helpers remain exported for compatibility but
model retired syntax such as `hover:p:4`. Do not use them for new presets; use
TeaCSS's suffix condition model, such as `p:4@hover`, instead.

## Usage

```ts
import {
  createValueHandler,
  cssLengthPercentageUnitRESource,
  cssLengthUnitRESource,
  cssLengthUnits,
  decodeArbitraryValue,
  getBracket,
  getOwn,
  h,
  isBareDashedIdentifier,
  makeArbitraryValueRule,
  makeGlobalValueRule,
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

Use `getOwn(record, key)` for user-controlled maps such as theme values and
static rule tables. It returns explicitly configured own properties—including
names such as `constructor`—while ignoring inherited object properties.

`cssLengthUnitRESource` and `cssLengthPercentageUnitRESource` are derived from
`cssLengthUnits`; reuse them when several helpers must validate the same modern
CSS length-unit vocabulary.

Use `makeArbitraryValueRule` for a dynamic fallback that accepts bracket values
and CSS variables. Use `makeGlobalValueRule` when the same fallback must also
accept CSS-wide keywords such as `inherit` and `unset`. Both builders preserve
the supplied matcher, CSS property, and autocomplete metadata; the rule value
must be the matcher's first capture group.

Use the chainable `h` parser when a value may take several forms. The first
matching handler wins, for example `h.bracket.cssvar.global.positiveInteger(value)`.
`valueHandlers` exposes the same parsers individually. Common CSS value types
include `alpha`, `integer`, `positiveInteger`, `customIdent`, and `url`, alongside
the existing bracket, variable, global-keyword, number, percentage, length, and
time handlers. Use `decodeArbitraryValue` when a helper needs exactly the same
arbitrary-value decoding as `h.bracket` without constructing a handler chain.
Use `isBareDashedIdentifier` when validating a CSS dashed identifier before
wrapping or otherwise interpreting it.

## Status

Pre-1.0. Helper behavior is kept framework-neutral and preset-oriented.
