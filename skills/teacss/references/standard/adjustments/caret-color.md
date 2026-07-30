# `caret-color`

Sets the color used by caret.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `caret-color:` | palette `<family>-<step>` ([families and roles](../../palette.md)); palette opacity `<family>-<step>/<opacity>` (e.g. `red-500/50`); named forms `auto`, `transparent`, `current`, `black`, `white`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `caret-color:auto`, `caret-color:red-500/50`, `caret-color:[#abc]` |

## Notes

- `caret-color:[black_white]`: `experimental` — CSS Basic UI Level 4 two-color caret syntax has limited browser support.
