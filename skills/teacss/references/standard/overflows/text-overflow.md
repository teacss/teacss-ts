# `text-overflow`

Controls how clipped inline content is signaled, commonly with an ellipsis. TeaCSS exposes it through the text-overflow: token prefix.

Standard category: [overflows](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `text-overflow:` | named forms `clip`, `ellipsis`, `truncate` | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `text-overflow:clip`, `text-overflow:ellipsis`, `text-overflow:truncate` |

## Notes

- Rule kind: `mixed`
- Token kinds: `direct`, `composite`
