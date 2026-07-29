# `alignment-baseline`

Chooses which baseline of an inline box aligns to its alignment context. TeaCSS exposes it through the alignment-baseline: token prefix.

Standard category: [typography](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `alignment-baseline:` | named forms `baseline`, `text-bottom`, `alphabetic`, `ideographic`, `middle`, `central`, `mathematical`, `text-top`; arbitrary CSS `[value]` (e.g. `[text-before-edge]`); variable `$name` (e.g. `$alignmentBaseline`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `alignment-baseline:baseline`, `alignment-baseline:[text-before-edge]`, `alignment-baseline:$alignmentBaseline` |
