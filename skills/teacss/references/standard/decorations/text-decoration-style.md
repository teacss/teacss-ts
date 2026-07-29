# `text-decoration-style`

Sets the stroke style for text decoration lines. TeaCSS exposes it through the decoration-style: token prefix.

Standard category: [decorations](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `decoration-style:` | named forms `solid`, `double`, `dotted`, `dashed`, `wavy`; arbitrary CSS `[value]` (e.g. `[wavy]`); variable `$name` (e.g. `$style`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `decoration-style:solid`, `decoration-style:[wavy]`, `decoration-style:$style` |
