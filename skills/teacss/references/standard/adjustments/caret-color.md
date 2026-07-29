# `caret-color`

Sets the color used by caret. TeaCSS exposes it through the caret-color: token prefix.

Standard category: [adjustments](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `caret-color:` | palette `<family>-<step>` ([families and roles](../../palette.md)); palette opacity `<family>-<step>/<opacity>` (e.g. `red-500/50`); named forms `auto`, `transparent`, `current`, `black`, `white`; arbitrary CSS `[value]` (e.g. `[#abc]`, `[black_white]`); variable `$name` with fallback (e.g. `$color`, `$color\|white`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `caret-color:auto`, `caret-color:red-500/50`, `caret-color:[#abc]` |

## Notes

- `caret-color:[black_white]`: `experimental` — CSS Basic UI Level 4 two-color caret syntax has limited browser support.
