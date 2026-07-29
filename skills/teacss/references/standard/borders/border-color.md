# `border-color`

Sets the color used by border. TeaCSS exposes it through several token prefixes, including the border-color:, border-t-color:, and border-r-color: forms.

Standard category: [borders](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `border-color:` | palette `<family>-<step>` ([families and roles](../../palette.md)); palette opacity `<family>-<step>/<opacity>` (e.g. `red-500/50`); named forms `transparent`, `current`, `black`, `white`; arbitrary CSS `[value]` (e.g. `[#abc]`); variable `$name` with fallback (e.g. `$color`, `$color\|white`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `border-color:gray-100`, `border-color:red-500/50`, `border-color:[#abc]` |
| `border-t-color:`, `border-r-color:`, `border-b-color:`, `border-l-color:`, `border-x-color:`, `border-y-color:`, `border-a-color:`, `border-c-color:`, `border-s-color:`, `border-e-color:`, `border-u-color:`, `border-n-color:` | palette `<family>-<step>` ([families and roles](../../palette.md)); palette opacity `<family>-<step>/<opacity>` (e.g. `red-500/50`); named forms `transparent`, `current`, `black`, `white`; arbitrary CSS `[value]` (e.g. `[#abc]`); variable `$name` with fallback (e.g. `$color`, `$color\|white`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `border-t-color:red-500`, `border-t-color:red-500/50`, `border-t-color:[#abc]` |
