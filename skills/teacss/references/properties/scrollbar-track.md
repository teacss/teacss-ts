# `scrollbar-track`

Controls scrollbar track, one part of scrolling behavior or scrollbar presentation.

See [scrollbar composition](../composition.md#scrollbars) before combining this form with related utilities.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `scrollbar-track:` | palette `<family>-<step>` ([families and roles](../standard.md#colors)); palette opacity `<family>-<step>/<opacity>` (e.g. `red-500/50`); named forms `transparent`, `current`, `black`, `white`; arbitrary `[value]`; variable `$name` / `$name\|fallback` | `scrollbar-track:gray-100`, `scrollbar-track:red-500/50`, `scrollbar-track:[#abc]` |

CSS-wide keywords are not accepted on this composed slot; use `scrollbar-color:<css-wide>` for the complete surface.
