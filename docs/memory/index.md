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
- [Documentation Standard](documentation-standard.md): durable documentation placement and writing rules.
- [Standard Rule Authoring Order](standard-rule-authoring-order.md): preset-standard rule files should list bare values first, static rules next, and dynamic matchers last.
- [Gradient stops use explicit fields](gradient-stop-explicit-fields.md): generated gradients use indexes `1…9`, explicit color/position/angle fields, and `g-<index>:none` deactivation.
- [Generated gradients exclude mask](generated-gradients-exclude-mask.md): generated gradients serve background and border only; all mask gradients belong to the typed masking family.
- [Mask stops use fixed indexes and explicit setup fields](mask-stop-explicit-fields.md): edge masks use `1/9`; typed masks use `1/5/9`, explicit `to/shape/from` setup, bracket-only complete slot arguments, and no typed stop aliases.
- [Linear gradient direction uses `g-to`](gradient-linear-direction.md): side/corner and angle directions share one `g-to:*` component; the standalone `g-angle:*` component is removed.
- [Mask Border Not Provided](mask-border-not-provided.md): mask-border utilities are not provided because Chromium lacks standard property support.
- [Chromium-unsupported properties are not provided](chromium-unsupported-properties-not-provided.md): utilities for explicitly unsupported or removed Chrome properties are excluded until interoperable browser support exists.
- [Chromium property review decisions](chromium-supported-properties-planned.md): records which multicol and gap-decoration properties are implemented or intentionally not provided.
- [Rule inset component boundary](rule-inset-component-boundary.md): cap/junction shorthands use full names and do not expose start/end subdivisions.
- [Timeline shorthand boundary](timeline-shorthand-boundary.md): timeline shorthands are not provided; fully spelled name/axis/inset longhands remain supported.
