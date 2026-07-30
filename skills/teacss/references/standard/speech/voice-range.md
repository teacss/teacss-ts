# `voice-range`

Controls voice range, one part of CSS Speech aural rendering and speech synthesis.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `voice-range:` | named forms `x-low`, `low`, `medium`, `high`, `x-high`, `+2st`; percentages such as `50%`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `voice-range:x-low`, `voice-range:[200Hz_absolute]`, `voice-range:low` |

## Notes

- Tier: `advanced`
- Browser gate: CSS Speech support varies widely by browser and assistive technology.
