# `page`

Assigns an element to a named page type for paged media and print output.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `page:` | named forms `auto`, `invoice`, `appendix`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `page:auto`, `page:[narrow]`, `page:$page` |

## Notes

- Tier: `advanced`
- Browser gate: Paged-media behavior depends on print engines and document formatters; verify the target renderer.
