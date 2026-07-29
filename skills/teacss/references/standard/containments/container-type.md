# `container-type`

Declares which axes of this element can be queried by container queries. TeaCSS exposes it through the container-type: token prefix.

Standard category: [containments](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `container-type:` | named forms `normal`, `size`, `inline-size`, `scroll-state`; arbitrary CSS `[value]` (e.g. `[inline-size_scroll-state]`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `container-type:normal`, `container-type:[inline-size_scroll-state]`, `container-type:size` |

## Notes

- `container-type:scroll-state`: `experimental` — CSS Conditional Rules Level 5 scroll-state containers have limited browser support.
- `container-type:[inline-size_scroll-state]`: `experimental` — CSS Conditional Rules Level 5 scroll-state containers have limited browser support.
