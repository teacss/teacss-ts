# `contain-intrinsic-height`

Provides fallback intrinsic height information while contained content is skipped. TeaCSS exposes it through the contain-intrinsic-h: token prefix.

Standard category: [containments](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `contain-intrinsic-h:` | theme scale `4x`; container scale `1c`; named forms `none`; lengths such as `200px`; arbitrary CSS `[value]` (e.g. `[auto_200px]`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `contain-intrinsic-h:none`, `contain-intrinsic-h:[auto_200px]`, `contain-intrinsic-h:1c` |
