# `clip-path`

Clips the painted area to a shape, hiding anything outside that path. TeaCSS exposes it through the clip-path: token prefix.

Standard category: [masking](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `clip-path:` | named forms `none`; arbitrary CSS `[value]` (e.g. `[circle(50%)]`, `[inset(10%)]`, `[polygon(0_0,100%_0,50%_100%)]`); variable `$name` (e.g. `$value`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `clip-path:none`, `clip-path:[circle(50%)]`, `clip-path:$value` |
