# `text-emphasis-position`

Controls text emphasis position, one part of inline text layout, decoration, or rendering. TeaCSS exposes it through the text-emphasis-position: token prefix.

Standard category: [decorations](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `text-emphasis-position:` | named forms `over`, `under`; arbitrary CSS `[value]` (e.g. `[over_right]`); variable `$name` (e.g. `$position`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `text-emphasis-position:over`, `text-emphasis-position:[over_right]`, `text-emphasis-position:$position` |
