# `inset-shadow-outline-color`

Sets the color used by inset shadow outline. TeaCSS exposes it through the inset-shadow-outline-color: token prefix.

Standard category: [shadows](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `inset-shadow-outline-color:` | palette `<family>-<step>` ([families and roles](../../palette.md)); palette opacity `<family>-<step>/<opacity>` (e.g. `red-500/50`); named forms `transparent`, `current`, `black`, `white`; arbitrary CSS `[value]` (e.g. `[#abc]`); variable `$name` with fallback (e.g. `$color`, `$color\|white`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `inset-shadow-outline-color:gray-100`, `inset-shadow-outline-color:red-500/50`, `inset-shadow-outline-color:[#abc]` |

## Notes

- Rule kind: `composer`
