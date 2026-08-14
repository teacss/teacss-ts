# `inset-shadow-outline-color`

Sets the color used by inset shadow outline.

See [shadow composition](../composition.md#shadows) before combining this form with related utilities.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `inset-shadow-outline-color:` | palette `<family>-<step>` ([families and roles](../standard.md#colors)); palette opacity `<family>-<step>/<opacity>` (e.g. `red-500/50`); named forms `transparent`, `current`, `black`, `white`; arbitrary `[value]`; variable `$name` / `$name\|fallback` | `inset-shadow-outline-color:gray-100`, `inset-shadow-outline-color:red-500/50`, `inset-shadow-outline-color:[#abc]` |

CSS-wide keywords are not accepted on this composed slot; use `box-shadow:<css-wide>` for the complete surface.
