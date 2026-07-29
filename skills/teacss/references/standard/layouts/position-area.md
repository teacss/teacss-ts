# `position-area`

Places an anchor-positioned element into a named region around its anchor. TeaCSS exposes it through the position-area: token prefix.

Standard category: [layouts](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `position-area:` | documented names (51); `span` name group (25; e.g. `span-top`, `span-bottom`, `span-left`); `self` name group (10; e.g. `self-start`, `self-end`, `self-x-start`); `center`, `top`, `bottom`, `left`, `right`, `start`, `end`, `x-start`, `x-end`, `y-start`, `y-end`, `block-start`, `block-end`, `inline-start`, `inline-end`, `none`; arbitrary CSS `[value]` (e.g. `[top_left]`, `[bottom_right]`); variable `$name` (e.g. `$area`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `position-area:center`, `position-area:[top_left]`, `position-area:$area` |
