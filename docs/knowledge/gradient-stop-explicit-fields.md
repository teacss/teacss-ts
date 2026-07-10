# Gradient stop explicit-field syntax

Status: implemented

Date: 2026-07-10

## Context

The previous gradient assembly accepted compact stop tokens such as `g-0:teal-500_0%`. That form combined the stop color and position behind an underscore delimiter, while the separate field forms used a different index spelling (`g-0-color:*` and `g-0-at:*`). The combination saved one token but made the grammar harder to scan, generate, validate, and edit independently.

TeaCSS prioritizes predictable output and low mental overhead over brevity. Gradient stops should therefore expose their two fields directly and use one spelling for every index.

## Accepted direction

The canonical stop vocabulary is:

```txt
g-0-color:<color>
g-0-at:<position>
g-1-color:<color>
g-1-at:<position>
...
g-9-color:<color>
g-9-at:<position>
g-0:none
...
g-9:none
```

The index and field name are separate dash-delimited segments. Surface overrides use the surface-first gradient prefix:

```txt
bg-g-0-color:teal-500
bg-g-0-at:0%
border-g-0-color:red-500
border-g-0-at:0deg
bg-g-5:none
border-g-5:none
```

Each token owns exactly one field. Endpoint positions default to `0%` for index `0` and `100%` for index `9`, so a normal two-stop gradient only needs the colors:

```txt
bg-gradient:linear g-0-color:teal-500 g-9-color:pink-500
```

The following forms are not part of the target contract:

```txt
g-0:<color>_<position>
g0-color:<color>
g0-at:<position>
g0:<color>_<position>
g0:none
```

Indexes `0` and `9` remain active by default. Authors may still override their positions with `g-0-at:*` and `g-9-at:*`; the defaults only make `g-0-at:0%` and `g-9-at:100%` redundant in normal cases. A middle index becomes active when either of its explicit fields is authored. Any index can be explicitly disabled with `g-<index>:none`, including endpoint indexes `0` and `9`; scoped forms disable that stop only for the selected surface. Under TeaCSS merging, `none` conflicts with the same index and scope's `color` and `at` fields, so the later form wins. Callers can omit an unused middle stop or disable an already-composed stop explicitly.

## Why this direction

- The token name states whether it changes color or position.
- Color values no longer share a parser delimiter with position values.
- LLMs can generate and modify one field without reconstructing a compound token.
- All indexes use the same `g-<index>-<field>` shape.
- Merge conflicts remain field-level and are visible from the class names.
- `g-<index>:none` provides a clear override when a composed stop must be removed.

## Implementation status

The runtime, merge plugin, rule tests, generated vocabulary, Storybook examples, package documentation, VS Code preview, and external TeaCSS skill use the explicit field syntax. The old compact-index and combined forms no longer match.

The migration was completed in verifiable slices:

1. Added and tested the explicit `g-<index>-color:*` and `g-<index>-at:*` parser and merge behavior.
2. Migrated repository-owned examples and generated references.
3. Confirmed no runtime consumer depends on combined `g-<index>:<color>_<position>` or compact-index `g<index>-*` forms.
4. Removed those old forms and added negative matching coverage.
5. Restored `g-0:none` through `g-9:none` as the single explicit stop-deactivation form.

No permanent compatibility alias is planned.
