# `text-wrap-mode`

Controls text wrap mode, one part of inline text layout, decoration, or rendering. TeaCSS exposes it through the text-wrap-mode: token prefix.

Standard category: [typography](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `text-wrap-mode:` | named forms `wrap`, `nowrap`; arbitrary CSS `[value]` (e.g. `[nowrap]`); variable `$name` (e.g. `$wrapMode`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `text-wrap-mode:wrap`, `text-wrap-mode:[nowrap]`, `text-wrap-mode:$wrapMode` |

## Notes

- Tier: `advanced`
