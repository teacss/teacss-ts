# `divide-color`

Sets the color used by divide.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `divide-color:`, `divide-inline-color:`, `divide-block-color:` | palette `<family>-<step>` ([families and roles](../standard.md#colors)); palette opacity `<family>-<step>/<opacity>` (e.g. `red-500/50`); named forms `transparent`, `current`, `black`, `white`; arbitrary `[value]`; variable `$name` / `$name\|fallback` | `divide-color:gray-100`, `divide-inline-color:red-500/50`, `divide-block-color:[#abc]` |

CSS-wide keywords are not accepted on this composed slot.
Logical axis colors override the common color. Color alone does not draw a divider.
