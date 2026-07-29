# `text-wrap-style`

Sets the visual style used by text wrap. TeaCSS exposes it through the text-wrap-style: token prefix.

Standard category: [typography](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `text-wrap-style:` | named forms `auto`, `balance`, `stable`, `pretty`, `avoid-orphans`; arbitrary CSS `[value]` (e.g. `[pretty]`); variable `$name` (e.g. `$wrapStyle`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `text-wrap-style:auto`, `text-wrap-style:[pretty]`, `text-wrap-style:$wrapStyle` |

## Notes

- Tier: `advanced`
