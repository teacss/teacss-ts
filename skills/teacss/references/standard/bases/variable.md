# `variable`

Defines a CSS custom property with TeaCSS syntax. This is a dynamic grammar, not a closed bare-token vocabulary.

## Accepted forms

| Form | Name and value | Examples |
| --- | --- | --- |
| `$<name>:<value>` | A non-empty name made from letters, digits, `_`, or `-`; use a plain token, bracketed CSS, `$other`, or `$other\|fallback` as the value | `$gap:1rem`, `$brand:#0f766e`, `$x:$gap`, `$shadow:[0_0_4px_red]` |

To consume a variable, put `$name` or `$name|fallback` after a focused property prefix, such as `m:$gap`. Only use this value form when that property's accepted-forms row allows variables. See [syntax](../../syntax.md) for bracket and fallback encoding.
