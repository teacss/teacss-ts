# `text-emphasis-skip`

Controls which characters are skipped when drawing text emphasis marks.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `text-emphasis-skip:` | named forms `spaces`, `punctuation`, `symbols`, `narrow`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `text-emphasis-skip:spaces`, `text-emphasis-skip:[spaces_punctuation]`, `text-emphasis-skip:$skip` |

## Notes

- Tier: `experimental`
- Browser gate: text-emphasis-skip is a draft property with limited browser support.
