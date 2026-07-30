# `footnote-policy`

Controls how much of a referenced footnote must fit in the same page fragment.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `footnote-policy:` | named forms `auto`, `line`, `block`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `footnote-policy:auto`, `footnote-policy:$policy`, `footnote-policy:line` |

## Notes

- Tier: `advanced`
- Browser gate: Paged-media behavior depends on print engines and document formatters; verify the target renderer.
