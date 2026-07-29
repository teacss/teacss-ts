# `overflow`

Controls what happens when content is larger than the box on one or both axes. TeaCSS exposes it through several token prefixes, including the overflow:, overflow-x:, and overflow-y: forms.

Standard category: [overflows](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `overflow:`, `overflow-x:`, `overflow-y:`, `overflow-a:`, `overflow-c:` | named forms `auto`, `hidden`, `clip`, `visible`, `scroll` | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `overflow:auto`, `overflow:hidden`, `overflow:clip` |
