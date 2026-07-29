# `offset-path`

Places the element on a motion path for offset-positioned animation. TeaCSS exposes it through the offset-path: token prefix.

Standard category: [motions](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `offset-path:` | named forms `none`, `border-box`; arbitrary CSS `[value]` (e.g. `[ray(90deg_farthest-side)]`, `[circle(32px_at_center)]`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `offset-path:none`, `offset-path:[ray(90deg_farthest-side)]`, `offset-path:[circle(32px_at_center)]` |
