# `inset`

Sets one or more offsets for a positioned element, such as top, right, bottom, and left. TeaCSS exposes it through several token prefixes, including the i:, i-x:, and i-y: forms.

Standard category: [spacing](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `i:`, `i-x:`, `i-y:`, `i-a:`, `i-c:`, `i-s:`, `i-e:`, `i-u:`, `i-n:`, `i-t:`, `i-r:`, `i-b:`, `i-l:` | theme scale `1x…9x`, `-1x…-9x`; named forms `auto`; numbers such as `0` | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `i:auto`, `i:-1x`, `i:0` |
