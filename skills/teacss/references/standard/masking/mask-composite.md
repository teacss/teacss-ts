# `mask-composite`

Controls mask composite, one part of how a mask hides or reveals painted pixels. TeaCSS exposes it through the mask-composite: token prefix.

Standard category: [masking](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `mask-composite:` | named forms `add`, `subtract`, `intersect`, `exclude`; arbitrary CSS `[value]` (e.g. `[add,_exclude]`); variable `$name` (e.g. `$composite`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `mask-composite:add`, `mask-composite:[add,_exclude]`, `mask-composite:$composite` |
