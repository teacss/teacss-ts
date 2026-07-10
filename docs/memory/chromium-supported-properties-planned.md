# Chromium property review decisions

The 22 properties previously tracked as Planned have been reviewed against the TeaCSS vocabulary boundary. Fourteen are implemented and eight fine-grained gap-decoration endpoints are intentionally Not provided.

- Chromium 145 multicol wrapping: `column-height` and `column-wrap`.
- Chromium 149 implemented gap-decoration properties: column/row `rule-inset-cap`, `rule-inset-start`, `rule-inset-end`, and `rule-inset-junction`, plus the four generic properties.
- Chromium 149 Not provided properties: column/row `rule-inset-cap-start`, `rule-inset-cap-end`, `rule-inset-junction-start`, and `rule-inset-junction-end`.

TeaCSS publishes `column-height:` and `column-wrap:` directly. Gap-decoration properties use axis-aware tokens such as `rule-column-inset-cap:`, `rule-row-inset-junction:`, and the generic `rule-inset-start:`. Cap and junction shorthands accept the CSS pair form but do not expose their start/end subdivisions. The existing aggregate `rule-inset:`, `rule-column-inset:`, and `rule-row-inset:` surfaces remain supported.

`font-synthesis` is not part of this backlog: TeaCSS already implements `font-synthesis:`, so Coverage records it as `Supported`. The separate Chromium-unsupported `font-synthesis-position` property remains `Not provided`.

Browser evidence: [Chrome 145 multicol wrapping](https://developer.chrome.com/blog/multicol-wrapping) and [Chrome 149 gap decorations](https://developer.chrome.com/blog/gap-decorations-stable).
