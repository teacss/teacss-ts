# Chromium-supported properties planned for TeaCSS

TeaCSS Coverage marks 22 currently unimplemented properties as `Planned` because they now have a stable Chromium implementation and fit the existing atomic rule families.

- Chromium 145 multicol wrapping: `column-height` and `column-wrap`.
- Chromium 149 gap-decoration inset details: `column-rule-inset-cap`, `column-rule-inset-cap-end`, `column-rule-inset-cap-start`, `column-rule-inset-end`, `column-rule-inset-junction`, `column-rule-inset-junction-end`, `column-rule-inset-junction-start`, `column-rule-inset-start`, and the corresponding eight `row-rule-*` properties, plus `rule-inset-cap`, `rule-inset-end`, `rule-inset-junction`, and `rule-inset-start`.

Planning does not publish syntax. Each property remains without a TeaCSS token until its rule, direct tests, vocabulary entry, and Storybook examples land together. The existing aggregate `rule-inset:`, `rule-column-inset:`, and `rule-row-inset:` surfaces remain supported.

`font-synthesis` is not part of this backlog: TeaCSS already implements `font-synthesis:`, so Coverage records it as `Supported`. The separate Chromium-unsupported `font-synthesis-position` property remains `Not provided`.

Browser evidence: [Chrome 145 multicol wrapping](https://developer.chrome.com/blog/multicol-wrapping) and [Chrome 149 gap decorations](https://developer.chrome.com/blog/gap-decorations-stable).
