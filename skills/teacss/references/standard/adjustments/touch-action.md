# `touch-action`

Controls touch action, changing how users can interact with the element. TeaCSS exposes it through the touch-action: token prefix.

Standard category: [adjustments](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `touch-action:` | named forms `auto`, `none`, `pan-x`, `pan-y`, `pan-left`, `pan-right`, `pan-up`, `pan-down`, `pinch-zoom`, `manipulation`; arbitrary CSS `[value]` (e.g. `[pan-x_pinch-zoom]`); variable `$name` (e.g. `$touchAction`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `touch-action:auto`, `touch-action:[pan-x_pinch-zoom]`, `touch-action:$touchAction` |
