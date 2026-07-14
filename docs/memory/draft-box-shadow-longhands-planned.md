# Draft box-shadow longhands are Planned

`box-shadow-offset:`, `box-shadow-blur:`, `box-shadow-spread:`, `box-shadow-position:`, and `box-shadow-color:` are Planned coverage items, not current TeaCSS utilities. Their rules, autocomplete entries, merge footprints, generated vocabulary, and Storybook pages were removed because the CSS Borders 4 longhands remain draft features without mature browser support.

Use a complete `box-shadow:` value for current offset, blur, spread, inset/outer position, and literal or layered color behavior. `shadow-color:` remains available only for recoloring TeaCSS's generated or themed outer-shadow layer. Reconsider the five Planned longhands only when their specification and browser implementations are mature enough for TeaCSS to provide predictable output.
