# `contain-intrinsic-width`

Provides fallback intrinsic width information while contained content is skipped. TeaCSS exposes it through the contain-intrinsic-w: token prefix.

Standard category: [containments](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `contain-intrinsic-w:` | theme scale `4x`; container scale `1c`; named forms `none`; lengths such as `300px`; arbitrary CSS `[value]` (e.g. `[auto_300px]`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `contain-intrinsic-w:none`, `contain-intrinsic-w:[auto_300px]`, `contain-intrinsic-w:1c` |
