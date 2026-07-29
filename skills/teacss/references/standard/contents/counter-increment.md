# `counter-increment`

Adds to a named CSS counter when the element appears. TeaCSS exposes it through the counter-increment: token prefix.

Standard category: [contents](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `counter-increment:` | named forms `none`, `section`; arbitrary CSS `[value]` (e.g. `[section_2]`); variable `$name` (e.g. `$counterIncrement`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `counter-increment:none`, `counter-increment:[section_2]`, `counter-increment:$counterIncrement` |
