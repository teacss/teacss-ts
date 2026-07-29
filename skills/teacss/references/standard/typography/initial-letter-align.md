# `initial-letter-align`

Chooses the font metrics used to align a CSS initial-letter drop cap. TeaCSS exposes it through the initial-letter-align: token prefix.

Standard category: [typography](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `initial-letter-align:` | named forms `alphabetic`, `ideographic`, `hanging`, `leading`, `border-box`; arbitrary CSS `[value]` (e.g. `[border-box_ideographic]`); variable `$name` (e.g. `$initialLetterAlign`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `initial-letter-align:alphabetic`, `initial-letter-align:[border-box_ideographic]`, `initial-letter-align:$initialLetterAlign` |
