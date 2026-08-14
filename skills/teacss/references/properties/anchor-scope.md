# `anchor-scope`

Limits which named anchors are visible to descendants for CSS anchor positioning.

## Accepted forms

| Form | Accepted values | Examples |
| --- | --- | --- |
| `anchor-scope:` | named forms `none`, `all`, `--anchor`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `anchor-scope:none`, `anchor-scope:[--anchor,_--tooltip]`, `anchor-scope:$scope` |

A lone bracketed dashed ident takes the uniform var() decode
(`anchor-scope:[--card]` emits `var(--card)`); write a literal name bare or
use a comma list for several names.
