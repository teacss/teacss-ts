# `baseline-shift`

Offsets an inline box after baseline alignment, such as for subscript or superscript. TeaCSS exposes it through the baseline-shift: token prefix.

Standard category: [typography](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `baseline-shift:` | named forms `sub`, `super`, `top`, `center`, `bottom`; percentages such as `50%`; lengths such as `10px`, `-0.2em`; arbitrary CSS `[value]` (e.g. `[10px]`); variable `$name` (e.g. `$baselineShift`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `baseline-shift:sub`, `baseline-shift:[10px]`, `baseline-shift:$baselineShift` |
