# `voice-balance`

Controls voice balance, one part of CSS Speech aural rendering and speech synthesis. TeaCSS exposes it through the voice-balance: token prefix.

Standard category: [speech](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `voice-balance:` | named forms `left`, `center`, `right`, `leftwards`, `rightwards`; numbers such as `-50`, `0`, `50` | variable `$name` / `$name\|fallback`, CSS-wide keywords | `voice-balance:left`, `voice-balance:-50`, `voice-balance:center` |

## Notes

- Tier: `advanced`
- Browser gate: CSS Speech support varies widely by browser and assistive technology.
