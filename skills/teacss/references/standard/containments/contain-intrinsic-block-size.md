# `contain-intrinsic-block-size`

Provides fallback logical block size information while contained content is skipped. TeaCSS exposes it through the contain-intrinsic-block-size: token prefix.

Standard category: [containments](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `contain-intrinsic-block-size:` | theme scale `3x`; container scale `2c`; named forms `none`; lengths such as `100px`; arbitrary CSS `[value]` (e.g. `[auto_100px]`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `contain-intrinsic-block-size:none`, `contain-intrinsic-block-size:[auto_100px]`, `contain-intrinsic-block-size:2c` |
