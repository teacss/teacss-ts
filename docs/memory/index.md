# Memory

This folder stores durable project notes explicitly requested by the user or distilled from `docs/knowledge/`.

## Rules

- Add one concise Markdown file per memory item.
- Use lowercase kebab-case filenames, such as `language-contract.md`.
- Keep notes factual, stable, and easy for future agents to scan.
- Do not copy long knowledge documents verbatim; summarize durable decisions and reusable rules.
- Update this index when adding or removing memory files.

## Index

- [Language Contract](language-contract.md): durable syntax and package-boundary rules for TeaCSS.
- [Icon utility syntax](icon-utility-syntax.md): preset-icons uses one `icon:<collection>-<icon>` grammar with deterministic collection parsing and no prefix aliases.
- [Generic merger package boundary](merge-package-boundary.md): generic class merging lives only in `@teacss/merge`; standard `cn` remains pre-bound and Core has no merger surface.
- [Documentation Standard](documentation-standard.md): durable documentation placement and writing rules.
- [Standard Rule Authoring Order](standard-rule-authoring-order.md): preset-standard rule files should list intentional bare static utilities first, static property/value rules next, and dynamic matchers last.
- [Gradient stops use explicit fields](gradient-stop-explicit-fields.md): generated gradients use indexes `1…9`, explicit color/position/angle fields, and `g-<index>:none` deactivation.
- [Mask edge stops use fixed indexes](mask-stop-explicit-fields.md): directional edge masks use only explicit `1/9` color/position fields, without hidden `from/to` aliases.
- [Generated mask gradients use fixed family layers](generated-mask-gradient-layers.md): linear, radial, and conic generated mask families coexist in a fixed intersecting stack; background and border remain single-layer.
- [Linear gradient direction uses `g-to` and `g-angle`](gradient-linear-direction.md): side/corner and angle directions have explicit components that share one merge state.
- [Generated gradient centers use `g-at` and `g-pivot`](gradient-at-pivot.md): radial and conic centers have separate components and internal states.
- [Mask Border Not Provided](mask-border-not-provided.md): mask-border utilities are not provided because Chromium lacks standard property support.
- [Chromium-unsupported properties are not provided](chromium-unsupported-properties-not-provided.md): utilities for explicitly unsupported or removed Chrome properties are excluded until interoperable browser support exists.
- [Chromium property review decisions](chromium-supported-properties-planned.md): records which multicol and gap-decoration properties are implemented or intentionally not provided.
- [Font synthesis uses longhands only](font-synthesis-longhands-only.md): provides weight, style, and small-caps controls while intentionally omitting the resetting shorthand and unsupported position longhand.
- [Decoration utility prefixes](decoration-utility-prefixes.md): decoration lines, skips, and underline position use focused prefixes; `strikeline` maps to `line-through`, while text emphasis and text stroke use explicit complete shorthand forms without bare defaults.
- [Speech boundaries use longhands only](speech-boundary-longhands-only.md): cue, rest, and pause expose explicit before/after utilities without aggregate shorthand classes.
- [Interest delay uses longhands only](interest-delay-longhands-only.md): opening and closing delays use explicit start/end utilities without an aggregate shorthand class.
- [Spatial navigation utility prefixes](spatial-navigation-prefixes.md): the three spatial navigation properties use the concise `spatial-nav-*` utility family without legacy aliases.
- [Explicit values and canonical spellings](explicit-values-and-canonical-spellings.md): standard-preset shorthands require values, convenience aliases are removed, and destructive recipe resets are not exposed.
- [Block step uses a bare default (superseded)](block-step-bare-default.md): historical decision replaced by the explicit-value contract.
- [Rule inset component boundary](rule-inset-component-boundary.md): cap/junction shorthands use full names and do not expose start/end subdivisions.
- [Box-shadow standard spellings are Planned](box-shadow-standard-spellings-planned.md): current outer shadows use `shadow:`; the `box-shadow:` shorthand and five CSS Borders 4 longhands stay together in Planned coverage.
- [Inset shadow families use the explicit `inset-shadow` prefix](inset-shadow-explicit-prefix.md): inset shadow and inside shadow-outline utilities, internal variables, and theme namespaces use one canonical full-name prefix without abbreviated aliases.
