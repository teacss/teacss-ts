# `shadow-outline-color`

Sets the color used by shadow outline.

See [shadow composition](../composition.md#shadows) before combining this form with related utilities.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `shadow-outline-color:` | palette `<family>-<step>` ([families and roles](../standard.md#colors)); palette opacity `<family>-<step>/<opacity>` (e.g. `red-500/50`); named forms `transparent`, `current`, `black`, `white`; arbitrary `[value]`; variable `$name` / `$name\|fallback` | `shadow-outline-color:gray-100`, `shadow-outline-color:red-500/50`, `shadow-outline-color:[#abc]` |

CSS-wide keywords are not accepted on this composed slot; use `box-shadow:<css-wide>` for the complete surface.
