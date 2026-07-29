# `outline-color`

Sets the color of the outline drawn outside the border edge. TeaCSS exposes it through the outline-color: token prefix.

Standard category: [outlines](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `outline-color:` | palette `<family>-<step>` ([families and roles](../../palette.md)); palette opacity `<family>-<step>/<opacity>` (e.g. `red-500/50`); named forms `transparent`, `current`, `black`, `white`; arbitrary CSS `[value]` (e.g. `[#abc]`); variable `$name` with fallback (e.g. `$color`, `$color\|white`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `outline-color:gray-100`, `outline-color:red-500/50`, `outline-color:[#abc]` |
