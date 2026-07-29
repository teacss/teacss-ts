# `overflow-clip-margin`

Extends the clip edge used when overflow is clipped, giving effects a little room to paint. TeaCSS exposes it through several token prefixes, including the overflow-m:, overflow-m-x:, and overflow-m-y: forms.

Standard category: [overflows](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `overflow-m:`, `overflow-m-x:`, `overflow-m-y:`, `overflow-m-a:`, `overflow-m-c:`, `overflow-m-t:`, `overflow-m-r:`, `overflow-m-b:`, `overflow-m-l:`, `overflow-m-s:`, `overflow-m-e:`, `overflow-m-u:`, `overflow-m-n:` | named forms `content-box`; numbers such as `0`, `2`, `4`; arbitrary CSS `[value]` (e.g. `[1rem]`, `[content-box_2px]`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `overflow-m:0`, `overflow-m:[1rem]`, `overflow-m:2` |
