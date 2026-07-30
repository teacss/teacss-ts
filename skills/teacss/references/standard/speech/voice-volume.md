# `voice-volume`

Controls voice volume, one part of CSS Speech aural rendering and speech synthesis.

## Accepted forms

Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.

| Form | Accepted values | Examples |
| --- | --- | --- |
| `voice-volume:` | named forms `silent`, `x-soft`, `soft`, `medium`, `loud`, `x-loud`, `-6dB`, `+3dB`; arbitrary `[value]`; variable `$name` / `$name\|fallback`; CSS-wide keywords | `voice-volume:silent`, `voice-volume:[soft_-3dB]`, `voice-volume:-6dB` |

## Notes

- Tier: `advanced`
- Browser gate: CSS Speech support varies widely by browser and assistive technology.
