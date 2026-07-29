# `counter-set`

Sets a named CSS counter to an exact value. TeaCSS exposes it through the counter-set: token prefix.

Standard category: [contents](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `counter-set:` | named forms `none`, `section`; arbitrary CSS `[value]` (e.g. `[section_9]`); variable `$name` (e.g. `$counterSet`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `counter-set:none`, `counter-set:[section_9]`, `counter-set:$counterSet` |
