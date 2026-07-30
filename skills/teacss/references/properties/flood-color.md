# `flood-color`

Sets the color used by flood.

See [filter composition](../composition.md#filters) before combining this form with related utilities.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `flood-color:` | palette `<family>-<step>` ([families and roles](../standard.md#colors)); palette opacity `<family>-<step>/<opacity>` (e.g. `red-500/50`); named forms `transparent`, `current`, `black`, `white`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `flood-color:gray-100`, `flood-color:red-500/50`, `flood-color:[#abc]` |
