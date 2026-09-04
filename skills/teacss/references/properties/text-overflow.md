# `text-overflow`

Controls how clipped inline content is signaled, commonly with an ellipsis.

See [overflow composition](../composition.md#truncation-and-overflow) before combining this form with related utilities.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `text-overflow:` | named forms `clip`, `ellipsis`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `text-overflow:clip`, `text-overflow:ellipsis`, `text-overflow:[fade(2ch)]` |

For single-line truncation, compose `overflow:hidden text-overflow:ellipsis
white-space:nowrap` or define an application shortcut. The form
`text-overflow:truncate` is not valid.
