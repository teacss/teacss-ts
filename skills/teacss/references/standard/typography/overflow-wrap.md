# `overflow-wrap`

Controls whether long words may break to avoid overflowing their line. TeaCSS exposes it through the overflow-wrap: token prefix.

Standard category: [typography](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `overflow-wrap:` | named forms `normal`, `break-word`, `anywhere`; arbitrary CSS `[value]` (e.g. `[anywhere]`); variable `$name` (e.g. `$overflowWrap`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `overflow-wrap:normal`, `overflow-wrap:[anywhere]`, `overflow-wrap:$overflowWrap` |
