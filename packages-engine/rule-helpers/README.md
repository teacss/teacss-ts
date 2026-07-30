# @teacss/rule-helpers

**Helpers for writing TeaCSS presets and directive transforms.**

## Purpose

This package provides reusable rule builders, TeaCSS value resolvers, CSS value
grammar, theme helpers, and shared constants for preset authors.

Preset and directive authors use these helpers to implement behavior consistent
with TeaCSS parsing and value conventions. The package does not choose a
preset's public utility prefixes, theme schema, or vocabulary-specific scales
and aliases, register a preset, or run CSS generation; the calling preset or
integration selects the generic building blocks and owns those public
vocabulary decisions.

## Usage

```ts
import {
  consumeCssIdentifier,
  createValueHandler,
  cssLengthPercentageUnitRESource,
  cssLengthUnitRESource,
  cssLengthUnits,
  decodeArbitraryValue,
  decodeCssIdentifier,
  getBracket,
  getOwn,
  h,
  isBareDashedIdentifier,
  isCssIdentifier,
  makeArbitraryValueRule,
  makeGlobalRules,
  makeGlobalValueRule,
  makeShorthandRules,
  makeStaticRules,
  parseCssColor,
  routeGlobalKeywordsToExactRules,
  transformThemeFn,
  valueHandlers,
} from "@teacss/rule-helpers";
```

Use these helpers when a preset needs behavior compatible with TeaCSS's standard
value and condition model. Use `makeShorthandRules` for bare shorthand rules
that should emit in TeaCSS's primitives layer by default, e.g.
`makeShorthandRules("outline", DEFAULT_OUTLINE)`.

Use `makeGlobalRules` for enum rules that also need exact dynamic CSS-wide
keywords. Apply `routeGlobalKeywordsToExactRules` to the flattened preset rules
before appending user rules so broad preset fallbacks cannot shadow those exact
global-keyword rules.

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

Import reusable TeaCSS value resolvers from their dedicated subpath:

```ts
import {
  applyOpacity,
  isCssVariableToken,
  resolveAlphaValue,
  resolveKeyword,
  resolveNumber,
  resolveThemeVariable,
  resolveTime,
} from "@teacss/rule-helpers/value-resolvers";
```

Use `resolveThemeVariable` for typed theme groups, `resolveKeyword` for
caller-supplied keyword sets, `resolveTime` and `resolveNumber` for TeaCSS
tokens, `isCssVariableToken` for `$name` syntax, and the opacity helpers for
color modifiers. Theme schemas, variable prefixes, passthrough keys, and
allowed values remain owned by the calling preset.

Use `isCssIdentifier` to validate a complete CSS identifier,
`consumeCssIdentifier` while scanning a larger value, and
`decodeCssIdentifier` when escaped spellings need a shared identity. These
primitives support non-ASCII names and CSS escapes.

Import generic top-level CSS value scanners from the dedicated subpath so
presets can share token splitting without loading the rule-authoring entry:

```ts
import {
  findClosingParenthesis,
  splitTopLevelCommas,
  splitTopLevelWhitespace,
} from "@teacss/rule-helpers/css-syntax";
```

Import complete CSS value grammar from its separate subpath:

```ts
import {
  inferNumericFunction,
  isCssColorValue,
  isCssEasingValue,
  isCssLengthValue,
  isCssTimeValue,
  isValidDropShadowArgument,
} from "@teacss/rule-helpers/css-value-syntax";
```

`css-syntax` contains lightweight top-level scanning and splitting primitives.
`css-value-syntax` contains complete validators and numeric type inference. Use
the dedicated grammar subpath when a consumer only needs value validation
without the root rule-authoring API. Resolvers that depend on the complete
grammar stay in `value-resolvers`, keeping the root rule-builder entry light.

## Status

Pre-1.0. Helper behavior is kept framework-neutral and preset-oriented.
