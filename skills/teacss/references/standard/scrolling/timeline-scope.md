# `timeline-scope`

Extends named scroll or view timeline lookup across an element's subtree. TeaCSS exposes it through the timeline-scope: token prefix.

Standard category: [scrolling](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `timeline-scope:` | named forms `none`, `--reveal`, `--page`; arbitrary CSS `[value]` (e.g. `[--reveal,--page]`); variable `$name` (e.g. `$scope`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `timeline-scope:none`, `timeline-scope:[--reveal,--page]`, `timeline-scope:$scope` |
