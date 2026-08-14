# `text-emphasis`

Controls text emphasis, one part of inline text layout, decoration, or rendering.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `text-emphasis:` | named forms `none`, `filled`, `open`, `dot`, `circle`, `double-circle`, `triangle`, `sesame`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `text-emphasis:none`, `text-emphasis:[filled_red]`, `text-emphasis:$value` |

This form writes only the native `text-emphasis` value; it does not add a
semantic color. Set color explicitly with
[`text-emphasis-color:`](text-emphasis-color.md).
