# Gradient stop explicit-field syntax

Status: implemented

Date: 2026-07-10

## Context

The previous gradient assembly accepted compact stop tokens such as `g-0:teal-500_0%` and later used one inferred `g-<index>-at:*` position field. Those forms either combined independent values or made length-percentage and angle-percentage positions compete for one public field.

TeaCSS prioritizes predictable output and low mental overhead over brevity. Gradient stops therefore expose color, linear/radial offset, and conic angle as independent fields.

## Accepted direction

The canonical stop vocabulary is:

```txt
g-0-color:<color>
g-0-offset:<length-percentage>
g-0-angle:<angle-percentage>
g-1-color:<color>
g-1-offset:<length-percentage>
g-1-angle:<angle-percentage>
...
g-9-color:<color>
g-9-offset:<length-percentage>
g-9-angle:<angle-percentage>
g-0:none
...
g-9:none
```

The index and field name are separate dash-delimited segments. Surface overrides use the surface-first gradient prefix:

```txt
bg-g-0-color:teal-500
bg-g-0-offset:0%
border-g-0-color:red-500
border-g-0-angle:0deg
bg-g-5:none
border-g-5:none
```

Each token owns exactly one field:

- `offset` accepts length or percentage positions and serves linear/radial gradients.
- `angle` accepts angle or percentage positions and serves conic gradients.
- Percentage and CSS-variable values stay in the explicitly named field.
- `offset` and `angle` can coexist at the same index and scope.

Endpoint positions default to `0%` for index `0` and `100%` for index `9`, so a normal two-stop gradient only needs the colors:

```txt
bg-gradient:linear g-0-color:teal-500 g-9-color:pink-500
```

The following forms are not part of the target contract:

```txt
g-0:<color>_<position>
g0-color:<color>
g0-at:<position>
g-0-at:<position>
g0:<color>_<position>
g0:none
```

Indexes `0` and `9` remain active by default. A middle index becomes active when color, offset, or angle is authored. Any index can be explicitly disabled with `g-<index>:none`, including endpoint indexes `0` and `9`; scoped forms disable that stop only for the selected surface. Under TeaCSS merging, `none` conflicts with every field at the same index and scope, so the later form wins. Fields at different scopes remain independent.

## Why this direction

- The token name states whether it changes color, linear/radial offset, or conic angle.
- Color values no longer share a parser delimiter with position values.
- Length and angle positions no longer compete for one merge field.
- LLMs can generate and modify one field without reconstructing a compound token.
- All indexes use the same `g-<index>-<field>` shape.
- Merge conflicts remain field-level and are visible from the class names.
- `g-<index>:none` provides a clear override when a composed stop must be removed.

## Implementation status

The runtime, merge plugin, rule tests, generated vocabulary, Storybook examples, package documentation, VS Code preview, and external TeaCSS skill use the explicit fields. The old compact-index, combined, and `g-<index>-at:*` forms no longer match.

The migration was completed in verifiable slices:

1. Added and tested the explicit `color`, `offset`, and `angle` parser and merge behavior.
2. Migrated repository-owned examples and generated references.
3. Confirmed no runtime consumer depends on combined `g-<index>:<color>_<position>` or compact-index `g<index>-*` forms.
4. Removed those old forms and added negative matching coverage.
5. Kept `g-0:none` through `g-9:none` as the single explicit stop-deactivation form.

No permanent compatibility alias is planned.
