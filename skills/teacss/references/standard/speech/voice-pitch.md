# `voice-pitch`

Controls voice pitch, one part of CSS Speech aural rendering and speech synthesis. TeaCSS exposes it through the voice-pitch: token prefix.

Standard category: [speech](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `voice-pitch:` | named forms `x-low`, `low`, `medium`, `high`, `x-high`, `+2st`; percentages such as `50%`; arbitrary CSS `[value]` (e.g. `[200Hz_absolute]`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `voice-pitch:x-low`, `voice-pitch:[200Hz_absolute]`, `voice-pitch:low` |

## Notes

- Tier: `advanced`
- Browser gate: CSS Speech support varies widely by browser and assistive technology.
