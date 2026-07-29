# `footnote-display`

Chooses whether footnotes are laid out as blocks, inline runs, or compactly when possible. TeaCSS exposes it through the footnote-display: token prefix.

Standard category: [publishing](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `footnote-display:` | named forms `block`, `inline`, `compact`; variable `$name` (e.g. `$display`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `footnote-display:block`, `footnote-display:$display`, `footnote-display:inline` |

## Notes

- Tier: `advanced`
- Browser gate: Paged-media behavior depends on print engines and document formatters; verify the target renderer.
