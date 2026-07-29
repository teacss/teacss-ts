# `mask-type`

Controls mask type, one part of how a mask hides or reveals painted pixels. TeaCSS exposes it through the mask-type: token prefix.

Standard category: [masking](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `mask-type:` | named forms `luminance`, `alpha`; arbitrary CSS `[value]` (e.g. `[alpha]`); variable `$name` (e.g. `$type`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `mask-type:luminance`, `mask-type:[alpha]`, `mask-type:$type` |
