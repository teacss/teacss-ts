# `field-sizing`

Controls whether form controls keep a fixed size or grow to fit their contents.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `field-sizing:` | named forms `fixed`, `content`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `field-sizing:fixed`, `field-sizing:[content]`, `field-sizing:$fieldSizing` |

## Notes

- Tier: `experimental`
- Browser gate: CSS Forms Level 1 field sizing has limited browser support.
