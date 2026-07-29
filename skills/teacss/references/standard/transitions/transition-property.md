# `transition-property`

Controls transition property, one part of how property changes animate between states. TeaCSS exposes it through the transition-property: token prefix.

Standard category: [transitions](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `transition-property:` | named forms `none`, `all`, `colors`, `opacity`, `shadow`, `transform`; arbitrary CSS `[value]` (e.g. `[color,_opacity]`); variable `$name` (e.g. `$property`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `transition-property:none`, `transition-property:[color,_opacity]`, `transition-property:$property` |
