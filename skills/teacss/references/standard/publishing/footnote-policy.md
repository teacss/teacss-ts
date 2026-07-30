# `footnote-policy`

Controls how much of a referenced footnote must fit in the same page fragment.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `footnote-policy:` | named forms `auto`, `line`, `block`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `footnote-policy:auto`, `footnote-policy:$policy`, `footnote-policy:line` |

## Notes

- Tier: `advanced`
- Browser gate: Paged-media behavior depends on print engines and document formatters; verify the target renderer.
