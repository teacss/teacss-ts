# `bookmark-level`

Sets the outline depth for generated document or PDF bookmarks. TeaCSS exposes it through the bookmark-level: token prefix.

Standard category: [publishing](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `bookmark-level:` | named forms `none`; numbers such as `1`, `2`, `3`; variable `$name` (e.g. `$level`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `bookmark-level:none`, `bookmark-level:$level`, `bookmark-level:1` |

## Notes

- Tier: `advanced`
- Browser gate: Paged-media behavior depends on print engines and document formatters; verify the target renderer.
