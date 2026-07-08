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
  makeShorthandRules,
  makeStaticRules,
  parseCssColor,
  transformThemeFn,
} from "@teacss/rule-helpers";
```

Use these helpers when a preset needs behavior compatible with TeaCSS's standard
value and condition model. Use `makeShorthandRules` for bare shorthand rules
that should emit in TeaCSS's primitives layer by default, e.g.
`makeShorthandRules("rule-column", DEFAULT_RULE, { property: "column-rule" })`.

## Status

Pre-1.0. Helper behavior is kept framework-neutral and preset-oriented.
