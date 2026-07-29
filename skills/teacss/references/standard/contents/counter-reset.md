# `counter-reset`

Creates or resets a named CSS counter at the element. TeaCSS exposes it through the counter-reset: token prefix.

Standard category: [contents](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `counter-reset:` | named forms `none`, `section`; arbitrary CSS `[value]` (e.g. `[section_4]`); variable `$name` (e.g. `$counterReset`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `counter-reset:none`, `counter-reset:[section_4]`, `counter-reset:$counterReset` |
