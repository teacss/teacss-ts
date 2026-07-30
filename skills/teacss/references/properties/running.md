# `running`

Names an element as a running header or footer source for paged media.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `running:` | named forms `none`, `chapter`, `--folio`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `running:none`, `running:$name`, `running:--folio` |

## Notes

- Tier: `advanced`
- Browser gate: Paged-media behavior depends on print engines and document formatters; verify the target renderer.
