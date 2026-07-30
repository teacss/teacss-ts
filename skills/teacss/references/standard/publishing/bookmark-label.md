# `bookmark-label`

Sets the text label used for a generated document or PDF bookmark.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `bookmark-label:` | arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `bookmark-label:[content(text)]`, `bookmark-label:$label`, `bookmark-label:[attr(title)]` |

## Notes

- Tier: `advanced`
- Browser gate: Paged-media behavior depends on print engines and document formatters; verify the target renderer.
