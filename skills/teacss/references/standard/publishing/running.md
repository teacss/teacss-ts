# `running`

Names an element as a running header or footer source for paged media. TeaCSS exposes it through the running: token prefix.

Standard category: [publishing](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `running:` | named forms `none`, `chapter`, `--folio`; variable `$name` (e.g. `$name`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `running:none`, `running:$name`, `running:--folio` |

## Notes

- Tier: `advanced`
- Browser gate: Paged-media behavior depends on print engines and document formatters; verify the target renderer.
