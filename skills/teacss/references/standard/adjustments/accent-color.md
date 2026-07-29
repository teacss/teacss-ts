# `accent-color`

Sets the color used by accent. TeaCSS exposes it through the accent-color: token prefix.

Standard category: [adjustments](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `accent-color:` | palette `<family>-<step>` ([families and roles](../../palette.md)); palette opacity `<family>-<step>/<opacity>` (e.g. `red-500/50`); named forms `auto`, `transparent`, `current`, `black`, `white`; arbitrary CSS `[value]` (e.g. `[#abc]`); variable `$name` with fallback (e.g. `$color`, `$color\|white`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `accent-color:auto`, `accent-color:red-500/50`, `accent-color:[#abc]` |
