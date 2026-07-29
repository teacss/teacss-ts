# `shadow-outline-offset-color`

Sets the color used by shadow outline offset. TeaCSS exposes it through the shadow-outline-offset-color: token prefix.

Standard category: [shadows](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `shadow-outline-offset-color:` | palette `<family>-<step>` ([families and roles](../../palette.md)); palette opacity `<family>-<step>/<opacity>` (e.g. `red-500/50`); named forms `transparent`, `current`, `black`, `white`; arbitrary CSS `[value]` (e.g. `[#abc]`); variable `$name` with fallback (e.g. `$color`, `$color\|white`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `shadow-outline-offset-color:gray-100`, `shadow-outline-offset-color:red-500/50`, `shadow-outline-offset-color:[#abc]` |

## Notes

- Rule kind: `composer`
