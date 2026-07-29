# `dominant-baseline`

Chooses the dominant baseline used for aligning inline and SVG text. TeaCSS exposes it through the dominant-baseline: token prefix.

Standard category: [typography](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `dominant-baseline:` | named forms `auto`, `text-bottom`, `alphabetic`, `ideographic`, `middle`, `central`, `mathematical`, `hanging`, `text-top`; arbitrary CSS `[value]` (e.g. `[central]`); variable `$name` (e.g. `$dominantBaseline`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `dominant-baseline:auto`, `dominant-baseline:[central]`, `dominant-baseline:$dominantBaseline` |
