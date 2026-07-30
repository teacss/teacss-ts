# `bookmark-level`

Sets the outline depth for generated document or PDF bookmarks.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `bookmark-level:` | named forms `none`; numbers such as `1`, `2`, `3`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `bookmark-level:none`, `bookmark-level:$level`, `bookmark-level:1` |

## Notes

- Tier: `advanced`
- Browser gate: Paged-media behavior depends on print engines and document formatters; verify the target renderer.
