# `voice-pitch`

Controls voice pitch, one part of CSS Speech aural rendering and speech synthesis.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `voice-pitch:` | named forms `x-low`, `low`, `medium`, `high`, `x-high`, `+2st`; percentages such as `50%`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `voice-pitch:x-low`, `voice-pitch:[200Hz_absolute]`, `voice-pitch:low` |

## Notes

- Tier: `advanced`
- Browser gate: CSS Speech support varies widely by browser and assistive technology.
