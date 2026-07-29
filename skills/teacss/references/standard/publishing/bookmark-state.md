# `bookmark-state`

Chooses whether a generated document bookmark starts open or closed. TeaCSS exposes it through the bookmark-state: token prefix.

Standard category: [publishing](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `bookmark-state:` | named forms `open`, `closed`; variable `$name` (e.g. `$state`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `bookmark-state:open`, `bookmark-state:$state`, `bookmark-state:closed` |

## Notes

- Tier: `advanced`
- Browser gate: Paged-media behavior depends on print engines and document formatters; verify the target renderer.
