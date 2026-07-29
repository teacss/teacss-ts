# `text-emphasis`

Controls text emphasis, one part of inline text layout, decoration, or rendering. TeaCSS exposes it through the text-emphasis: token prefix.

Standard category: [decorations](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `text-emphasis:` | named forms `none`, `filled`, `open`, `dot`, `circle`, `double-circle`, `triangle`, `sesame`; arbitrary CSS `[value]` (e.g. `[filled_red]`); variable `$name` (e.g. `$value`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `text-emphasis:none`, `text-emphasis:[filled_red]`, `text-emphasis:$value` |

## Notes

- Rule kind: `shorthand`
