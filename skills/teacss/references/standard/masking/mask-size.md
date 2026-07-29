# `mask-size`

Controls mask size, one part of how a mask hides or reveals painted pixels. TeaCSS exposes it through the mask-size: token prefix.

Standard category: [masking](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `mask-size:` | named forms `auto`, `cover`, `contain`, `full`; percentages such as `50%`; lengths such as `100px`; arbitrary CSS `[value]` (e.g. `[120px_60px]`); variable `$name` (e.g. `$size`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `mask-size:auto`, `mask-size:[120px_60px]`, `mask-size:$size` |
