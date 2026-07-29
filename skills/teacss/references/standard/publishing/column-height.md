# `column-height`

Controls CSS column-height. Use these classes when that property needs to be set directly from markup. TeaCSS exposes it through the column-height: token prefix.

Standard category: [publishing](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `column-height:` | container scale `1c`; named forms `auto`; numbers such as `12`; arbitrary CSS `[value]` (e.g. `[20ch]`); variable `$name` (e.g. `$height`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `column-height:auto`, `column-height:[20ch]`, `column-height:$height` |

## Notes

- Tier: `experimental`
- Browser gate: CSS Multi-column Layout Level 2 properties have limited browser support.
