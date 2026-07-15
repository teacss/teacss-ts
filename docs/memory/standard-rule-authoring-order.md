# Standard Rule Authoring Order

- For `@teacss/preset-standard` rule files, organize rule entries by matching shape: bare values first, static rules next, dynamic matchers last.
- Bare values are exact, intentional static tokens that emit declarations without a `property:` value prefix, such as the generated-mask activators `mask-g-linear`, `mask-g-radial`, and `mask-g-conic`.
- Do not add a bare shorthand default when the corresponding CSS shorthand has meaningful components; require an explicit bracket value, variable, or longhands instead.
- Static rules are finite, enum-like property/value surfaces, usually represented by `makeStaticRules(...)`.
- Dynamic matchers are open-ended regexp/function rules for arbitrary bracket values, CSS variables, numbers, dashed identifiers, and similar parsed forms.
- Keep this order when adding or reorganizing rule families unless a local match-order dependency requires otherwise; document any exception near the rule.
