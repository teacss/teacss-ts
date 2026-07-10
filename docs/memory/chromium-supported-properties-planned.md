# Chromium-supported properties implemented in TeaCSS

The 22 properties previously tracked as Planned are now implemented and recorded as `Supported` in the W3C coverage matrix. Each property has a rule, direct tests, vocabulary entries, and a Storybook example.

- Chromium 145 multicol wrapping: `column-height` and `column-wrap`.
- Chromium 149 gap-decoration inset details: `column-rule-inset-cap`, `column-rule-inset-cap-end`, `column-rule-inset-cap-start`, `column-rule-inset-end`, `column-rule-inset-junction`, `column-rule-inset-junction-end`, `column-rule-inset-junction-start`, `column-rule-inset-start`, and the corresponding eight `row-rule-*` properties, plus `rule-inset-cap`, `rule-inset-end`, `rule-inset-junction`, and `rule-inset-start`.

TeaCSS publishes `column-height:` and `column-wrap:` directly. Gap-decoration properties use the established axis-aware tokens such as `rule-column-inset-cap:`, `rule-row-inset-junction-start:`, and the generic `rule-inset-start:`. Cap and junction shorthands accept the CSS pair form; endpoint and start/end controls accept a single inset value. The existing aggregate `rule-inset:`, `rule-column-inset:`, and `rule-row-inset:` surfaces remain supported.

`font-synthesis` is not part of this backlog: TeaCSS already implements `font-synthesis:`, so Coverage records it as `Supported`. The separate Chromium-unsupported `font-synthesis-position` property remains `Not provided`.

Browser evidence: [Chrome 145 multicol wrapping](https://developer.chrome.com/blog/multicol-wrapping) and [Chrome 149 gap decorations](https://developer.chrome.com/blog/gap-decorations-stable).
