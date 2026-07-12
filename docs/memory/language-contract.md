# Language Contract

- TeaCSS uses colon syntax: `property:value`, such as `p:4` and `bg-color:red-500`.
- A token shape is `(property:value | keyword)[!](@cond)*`.
- Negative values belong on the value side, such as `m:-4`; do not introduce `-m:4` syntax.
- The `@` condition axis owns selectors and conditions relative to the styled element.
- Multiple `@` segments are AND conditions.
- Use `@!disabled` for condition negation and `bg-color:red-500!` for important declarations.
- Use `{decl;decl}@cond` only as local grouping; grouping expands to atomic tokens and emits no CSS by itself.
- `@teacss/core` owns mechanism: parsing, condition resolution, generation, layers, config, and shortcuts.
- `@teacss/merge` is the only generic class-merger package; Core has no merger exports, merger method, or merger config fields.
- `@teacss/preset-standard` owns vocabulary: utility names, value scales, palette, theme, condition aliases, and preset-specific behavior.
- Keep implemented behavior separate from proposals and pending decisions.
