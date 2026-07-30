# `footnote-display`

Chooses whether footnotes are laid out as blocks, inline runs, or compactly when possible.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `footnote-display:` | named forms `block`, `inline`, `compact`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `footnote-display:block`, `footnote-display:$display`, `footnote-display:inline` |

## Notes

- Tier: `advanced`
- Browser gate: Paged-media behavior depends on print engines and document formatters; verify the target renderer.
