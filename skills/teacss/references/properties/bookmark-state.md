# `bookmark-state`

Chooses whether a generated document bookmark starts open or closed.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `bookmark-state:` | named forms `open`, `closed`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `bookmark-state:open`, `bookmark-state:$state`, `bookmark-state:closed` |

## Notes

- Tier: `advanced`
- Browser gate: Paged-media behavior depends on print engines and document formatters; verify the target renderer.
