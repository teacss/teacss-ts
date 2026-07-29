# `position-anchor`

Selects the anchor element that an anchor-positioned box should use for placement. TeaCSS exposes it through the position-anchor: token prefix.

Standard category: [layouts](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `position-anchor:` | named forms `normal`, `none`, `auto`, `match-parent`, `--anchor`, `--tooltip`; variable `$name` (e.g. `$anchor`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `position-anchor:normal`, `position-anchor:$anchor`, `position-anchor:--anchor` |
