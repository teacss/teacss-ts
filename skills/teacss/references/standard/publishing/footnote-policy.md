# `footnote-policy`

Controls how much of a referenced footnote must fit in the same page fragment. TeaCSS exposes it through the footnote-policy: token prefix.

Standard category: [publishing](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `footnote-policy:` | named forms `auto`, `line`, `block`; variable `$name` (e.g. `$policy`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `footnote-policy:auto`, `footnote-policy:$policy`, `footnote-policy:line` |

## Notes

- Tier: `advanced`
- Browser gate: Paged-media behavior depends on print engines and document formatters; verify the target renderer.
