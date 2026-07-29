# `mask-image`

Controls mask image, one part of how a mask hides or reveals painted pixels. TeaCSS exposes it through the mask-image: token prefix.

Standard category: [masking](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `mask-image:` | named forms `none`; arbitrary CSS `[value]` (e.g. `[url(mask.svg)]`); variable `$name` (e.g. `$image`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `mask-image:none`, `mask-image:[url(mask.svg)]`, `mask-image:$image` |
