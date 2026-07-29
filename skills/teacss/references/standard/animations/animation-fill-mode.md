# `animation-fill-mode`

Controls animation fill mode, one part of how CSS animations run over time. TeaCSS exposes it through the animation-fill: token prefix.

Standard category: [animations](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `animation-fill:` | named forms `none`, `forwards`, `backwards`, `both`; arbitrary CSS `[value]` (e.g. `[none,_both]`); variable `$name` (e.g. `$fillMode`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `animation-fill:none`, `animation-fill:[none,_both]`, `animation-fill:$fillMode` |
