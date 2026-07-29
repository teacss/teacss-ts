# `page`

Assigns an element to a named page type for paged media and print output. TeaCSS exposes it through the page: token prefix.

Standard category: [publishing](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `page:` | named forms `auto`, `invoice`, `appendix`; arbitrary CSS `[value]` (e.g. `[narrow]`); variable `$name` (e.g. `$page`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `page:auto`, `page:[narrow]`, `page:$page` |

## Notes

- Tier: `advanced`
- Browser gate: Paged-media behavior depends on print engines and document formatters; verify the target renderer.
