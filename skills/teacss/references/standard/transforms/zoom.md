# `zoom`

Controls zoom, one part of how CSS transforms alter the element's rendered geometry. TeaCSS exposes it through the zoom: token prefix.

Standard category: [transforms](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `zoom:` | numbers such as `0.5`, `1`, `1.5`; percentages such as `50%`, `100%`, `150%`; arbitrary CSS `[value]` (e.g. `[calc(1_+_0.25)]`); variable `$name` (e.g. `$zoom`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `zoom:0.5`, `zoom:[calc(1_+_0.25)]`, `zoom:$zoom` |
