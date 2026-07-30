# `background-color`

Sets the color painted behind an element's content and padding.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `bg-color:` | palette `<family>-<step>` ([families and roles](../../palette.md)); palette opacity `<family>-<step>/<opacity>` (e.g. `red-500/50`); named forms `transparent`, `current`, `black`, `white`; CSS functions such as `rgb(0,0,0)`; slash forms such as `current/50`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `bg-color:gray-100`, `bg-color:red-500/50`, `bg-color:[#abc]` |

## Usage notes

Palette values use the shared semantic steps. `current` maps to `currentColor`; an opacity suffix changes only this color value.
