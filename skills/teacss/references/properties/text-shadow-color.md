# `text-shadow-color`

Sets the color used by text shadow.

See [shadow composition](../composition.md#shadows) before combining this form with related utilities.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `text-shadow-color:` | palette `<family>-<step>` ([families and roles](../standard.md#colors)); palette opacity `<family>-<step>/<opacity>` (e.g. `red-500/50`); named forms `transparent`, `current`, `black`, `white`; arbitrary `[value]`; variable `$name` / `$name\|fallback` | `text-shadow-color:gray-100`, `text-shadow-color:red-500/50`, `text-shadow-color:[#abc]` |

CSS-wide keywords are not accepted on this composed slot; use `text-shadow:<css-wide>` for the complete surface.
