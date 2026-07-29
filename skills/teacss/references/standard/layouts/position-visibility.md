# `position-visibility`

Controls when an anchor-positioned element is hidden because its anchor is invalid, invisible, or overflowing. TeaCSS exposes it through the position-vis: token prefix.

Standard category: [layouts](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `position-vis:` | named forms `always`, `anchor-valid`, `anchor-visible`, `no-overflow`; arbitrary CSS `[value]` (e.g. `[anchor-valid_no-overflow]`); variable `$name` (e.g. `$visibility`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `position-vis:always`, `position-vis:[anchor-valid_no-overflow]`, `position-vis:$visibility` |
