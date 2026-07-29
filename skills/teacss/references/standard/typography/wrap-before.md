# `wrap-before`

Controls line, flex, or fragmentation break opportunities before an element. TeaCSS exposes it through the wrap-before: token prefix.

Standard category: [typography](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `wrap-before:` | named forms `auto`, `avoid`, `avoid-line`, `avoid-flex`, `line`, `flex`; arbitrary CSS `[value]` (e.g. `[avoid-flex]`); variable `$name` (e.g. `$wrapBefore`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `wrap-before:auto`, `wrap-before:[avoid-flex]`, `wrap-before:$wrapBefore` |
