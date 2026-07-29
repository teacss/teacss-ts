# `contain-intrinsic-inline-size`

Provides fallback logical inline size information while contained content is skipped. TeaCSS exposes it through the contain-intrinsic-inline-size: token prefix.

Standard category: [containments](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `contain-intrinsic-inline-size:` | theme scale `3x`; container scale `2c`; named forms `none`; lengths such as `50px`; arbitrary CSS `[value]` (e.g. `[auto_50px]`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `contain-intrinsic-inline-size:none`, `contain-intrinsic-inline-size:[auto_50px]`, `contain-intrinsic-inline-size:2c` |
