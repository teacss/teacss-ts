# `bookmark-label`

Sets the text label used for a generated document or PDF bookmark. TeaCSS exposes it through the bookmark-label: token prefix.

Standard category: [publishing](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `bookmark-label:` | arbitrary CSS `[value]` (e.g. `[content(text)]`, `[attr(title)]`); variable `$name` (e.g. `$label`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `bookmark-label:[content(text)]`, `bookmark-label:$label`, `bookmark-label:[attr(title)]` |

## Notes

- Tier: `advanced`
- Browser gate: Paged-media behavior depends on print engines and document formatters; verify the target renderer.
