# `border-repeat`

Controls border repeat, one part of the border drawn around the element. TeaCSS exposes it through the border-repeat: token prefix.

Standard category: [borders](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `border-repeat:` | named forms `stretch`, `repeat`, `round`, `space`; arbitrary CSS `[value]` (e.g. `[stretch_round]`); variable `$name` (e.g. `$repeat`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `border-repeat:stretch`, `border-repeat:[stretch_round]`, `border-repeat:$repeat` |
