# `overscroll-behavior`

Controls whether scroll gestures chain to a parent scroller when this scroller reaches an edge. TeaCSS exposes it through several token prefixes, including the overscroll:, overscroll-x:, and overscroll-y: forms.

Standard category: [scrolling](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `overscroll:`, `overscroll-x:`, `overscroll-y:`, `overscroll-a:`, `overscroll-c:` | named forms `auto`, `contain`, `none` | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `overscroll:auto`, `overscroll:contain`, `overscroll:none` |
