# `text-decoration-thickness`

Sets the thickness of text decoration lines. TeaCSS exposes it through the decoration-thickness: token prefix.

Standard category: [decorations](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `decoration-thickness:` | named forms `auto`, `from-font`; numbers such as `2`, `4`; percentages such as `50%`; arbitrary CSS `[value]` (e.g. `[3px]`); variable `$name` (e.g. `$thickness`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `decoration-thickness:auto`, `decoration-thickness:[3px]`, `decoration-thickness:$thickness` |
