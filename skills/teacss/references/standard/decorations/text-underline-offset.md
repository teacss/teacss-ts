# `text-underline-offset`

Controls text underline offset, one part of inline text layout, decoration, or rendering. TeaCSS exposes it through the underline-offset: token prefix.

Standard category: [decorations](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `underline-offset:` | named forms `auto`; numbers such as `2`, `4`; percentages such as `50%`; arbitrary CSS `[value]` (e.g. `[3px]`); variable `$name` (e.g. `$offset`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `underline-offset:auto`, `underline-offset:[3px]`, `underline-offset:$offset` |
