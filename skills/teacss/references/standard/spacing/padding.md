# `padding`

Adds inside spacing between the content and border edges. TeaCSS exposes it through several token prefixes, including the p:, p-x:, and p-y: forms.

Standard category: [spacing](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `p:` | theme scale `1x…9x`; numbers such as `0`, `0.5`, `10`; percentages such as `10%`; lengths such as `10px`; arbitrary CSS `[value]` (e.g. `[2px_4px]`, `[calc(1rem_+_2px)]`); variable `$name` with fallback (e.g. `$padding`, `$padding\|2px`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `p:1x`, `p:[2px_4px]`, `p:$padding` |
| `p-x:`, `p-y:`, `p-a:`, `p-c:`, `p-s:`, `p-e:`, `p-u:`, `p-n:`, `p-t:`, `p-r:`, `p-b:`, `p-l:` | theme scale `1x…9x`; numbers such as `0`, `4`; arbitrary CSS `[value]` (e.g. `[2px]`); variable `$name` (e.g. `$padding`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `p-x:1x`, `p-x:[2px]`, `p-x:$padding` |
