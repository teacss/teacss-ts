# `list-style-type`

Chooses the marker style used by list items, such as discs, decimals, or custom symbols. TeaCSS exposes it through the list-style-type: token prefix.

Standard category: [contents](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `list-style-type:` | named forms `none`, `disc`, `circle`, `square`, `decimal`, `decimal-leading-zero`, `lower-roman`, `upper-roman`, `lower-greek`, `lower-latin`, `upper-latin`, `armenian`, `georgian`, `lower-alpha`, `upper-alpha`, `upper-greek`; arbitrary CSS `[value]` (e.g. `[katakana]`); variable `$name` (e.g. `$listStyleType`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `list-style-type:none`, `list-style-type:[katakana]`, `list-style-type:$listStyleType` |
