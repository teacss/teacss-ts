# `lighting-color`

Sets the color used by lighting.

See [filter composition](../composition.md#filters) before combining this form with related utilities.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `lighting-color:` | palette `<family>-<step>` ([families and roles](../standard.md#colors)); palette opacity `<family>-<step>/<opacity>` (e.g. `red-500/50`); named forms `transparent`, `current`, `black`, `white`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `lighting-color:gray-100`, `lighting-color:red-500/50`, `lighting-color:[#abc]` |
