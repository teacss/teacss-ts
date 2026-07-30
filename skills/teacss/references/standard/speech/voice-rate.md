# `voice-rate`

Controls voice rate, one part of CSS Speech aural rendering and speech synthesis.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `voice-rate:` | named forms `normal`, `x-slow`, `slow`, `medium`, `fast`, `x-fast`; numbers such as `80`, `120`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `voice-rate:normal`, `voice-rate:[fast_120%]`, `voice-rate:x-slow` |

## Notes

- Tier: `advanced`
- Browser gate: CSS Speech support varies widely by browser and assistive technology.
