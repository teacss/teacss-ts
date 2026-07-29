# `pointer-events`

Controls pointer events, changing how users can interact with the element. TeaCSS exposes it through the pointer-events: token prefix.

Standard category: [adjustments](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `pointer-events:` | named forms `auto`, `none`, `visiblePainted`, `visibleFill`, `visibleStroke`, `visible`, `painted`, `fill`, `stroke`, `all`, `bounding-box`; arbitrary CSS `[value]` (e.g. `[visiblePainted]`); variable `$name` (e.g. `$pointerEvents`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `pointer-events:auto`, `pointer-events:[visiblePainted]`, `pointer-events:$pointerEvents` |
