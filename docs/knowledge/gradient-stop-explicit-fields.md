# Gradient stop explicit-field syntax

Status: implemented

Date: 2026-07-10

## Context

The previous gradient assembly accepted compact stop tokens such as `g-0:teal-500_0%`. That form combined the stop color and position behind an underscore delimiter, while the separate field forms used a different index spelling (`g-0-color:*` and `g-0-at:*`). The combination saved one token but made the grammar harder to scan, generate, validate, and edit independently.

TeaCSS prioritizes predictable output and low mental overhead over brevity. Gradient stops should therefore expose their two fields directly and use one spelling for every index.

## Accepted direction

The canonical stop vocabulary is:

```txt
g0-color:<color>
g0-at:<position>
g1-color:<color>
g1-at:<position>
...
g9-color:<color>
g9-at:<position>
```

The index is attached directly to `g`; the field name remains a separate dash segment. Scoped forms keep the existing component-scope position:

```txt
g0-color/bg:teal-500
g0-at/bg:0%
g0-color/border:red-500
g0-at/border:0deg
```

Each token owns exactly one field. A complete two-stop gradient is intentionally explicit:

```txt
bg-gradient:linear g0-color:teal-500 g0-at:0% g9-color:pink-500 g9-at:100%
```

The following forms are not part of the target contract:

```txt
g-0:<color>_<position>
g-0-color:<color>
g-0-at:<position>
g0:<color>_<position>
g0:none
```

Indexes `0` and `9` remain active by default. A middle index becomes active when either of its explicit fields is authored. The target vocabulary does not include a stop-level `none` or combined deactivation shorthand; callers that do not want a middle stop omit its `color` and `at` tokens.

## Why this direction

- The token name states whether it changes color or position.
- Color values no longer share a parser delimiter with position values.
- LLMs can generate and modify one field without reconstructing a compound token.
- All indexes use the same `g<index>-<field>` shape.
- Merge conflicts remain field-level and are visible from the class names.

## Implementation status

The runtime, merge plugin, rule tests, generated vocabulary, Storybook examples, package documentation, VS Code preview, and external TeaCSS skill use the explicit field syntax. The old `g-<index>` forms no longer match.

The migration was completed in verifiable slices:

1. Added and tested the explicit `g<index>-color:*` and `g<index>-at:*` parser and merge behavior.
2. Migrated repository-owned examples and generated references.
3. Confirmed no runtime consumer depends on `g-<index>:*`, `g-<index>-color:*`, `g-<index>-at:*`, or `g-<middle-index>:none`.
4. Removed those old forms and added negative matching coverage.

No permanent compatibility alias is planned.
