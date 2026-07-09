# Gradient stop explicit-field syntax

Status: accepted direction, implementation pending

Date: 2026-07-10

## Context

The implemented gradient assembly currently accepts compact stop tokens such as `g-0:teal-500_0%`. That form combines the stop color and position behind an underscore delimiter, while the separate field forms use a different index spelling (`g-0-color:*` and `g-0-at:*`). The combination saves one token but makes the grammar harder to scan, generate, validate, and edit independently.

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

## Migration boundary

This is an accepted target, not a claim about the current runtime. The implementation still supports the older `g-<index>` forms until the gradient rule, tests, generated vocabulary, Storybook examples, package documentation, and external TeaCSS skill are migrated together.

The implementation change should proceed in verifiable slices:

1. Add and test the explicit `g<index>-color:*` and `g<index>-at:*` parser and merge behavior.
2. Migrate repository-owned examples and generated references.
3. Confirm no repository consumer depends on `g-<index>:*`, `g-<index>-color:*`, `g-<index>-at:*`, or `g-<middle-index>:none`.
4. Remove those old forms and add negative matching coverage.

No permanent compatibility alias is planned.
