# `padding`

Adds inside spacing between the content and border edges.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `p:` | theme scale `1x…9x`; numbers such as `0`, `0.5`, `10`; percentages such as `10%`; lengths such as `10px`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `p:1x`, `p:[2px_4px]`, `p:$padding` |
| `p-x:`, `p-y:`, `p-a:`, `p-c:`, `p-s:`, `p-e:`, `p-u:`, `p-n:`, `p-t:`, `p-r:`, `p-b:`, `p-l:` | theme scale `1x…9x`; numbers such as `0`, `4`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `p-x:1x`, `p-x:[2px]`, `p-x:$padding` |
