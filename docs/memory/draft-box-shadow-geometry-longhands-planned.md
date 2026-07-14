# Draft box-shadow geometry longhands are Planned

`box-shadow-offset:`, `box-shadow-blur:`, `box-shadow-spread:`, and `box-shadow-position:` are Planned coverage items, not current TeaCSS utilities. Their rules, autocomplete entries, merge footprints, generated vocabulary, and Storybook pages were removed because the CSS Borders 4 longhands remain draft features without mature browser support.

Use a complete `box-shadow:` value for current offset, blur, spread, and inset/outer position behavior. `box-shadow-color:` remains a separate browser-gated utility and is outside this decision. Reconsider the four Planned longhands only when their specification and browser implementations are mature enough for TeaCSS to provide predictable output.
