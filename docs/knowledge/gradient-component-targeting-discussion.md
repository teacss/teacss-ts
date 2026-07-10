# Gradient Component Targeting Discussion

状态:discussion / not approved / no implementation

日期:2026-07-10

关联:

- [Gradient assembly spec](../specs/v00.01-gradient-assembly.md)
- [Gradient stop explicit-field syntax](gradient-stop-explicit-fields.md)

本文讨论 generated background/border gradient components 的 target syntax。目标是把 surface 从 slash suffix 移到 prefix,并把 slash namespace 保留给 gradient type qualification。本文不修改 accepted spec 或当前实现。

## 1. Current Syntax

当前 component shape:

```txt
g-<component>:<value>
g-<component>/<surface>:<value>
```

Examples:

```txt
g-to:right
g-to/bg:right
g-to/border:right

g-0-color:teal-500
g-0-color/bg:teal-500
g-0-color/border:red-500
g-5/bg:none
```

`/bg` 与 `/border` 目前表达 surface-specific override。Effective lookup 是 surface-scoped component -> global component -> surface default。

## 2. Proposed Surface-First Syntax

Candidate mapping:

| Current | Candidate |
|---|---|
| `g-to/bg:right` | `bg-g-to:right` |
| `g-angle/border:45deg` | `border-g-angle:45deg` |
| `g-0-color/bg:teal-500` | `bg-g-0-color:teal-500` |
| `g-0-at/border:0deg` | `border-g-0-at:0deg` |
| `g-5/bg:none` | `bg-g-5:none` |

Global forms remain unchanged:

```txt
g-to:right
g-angle:45deg
g-0-color:teal-500
g-0-at:0%
g-5:none
```

Surface-specific forms use an explicit owner prefix:

```txt
bg-g-to:right
bg-g-0-color:teal-500

border-g-to:right
border-g-0-color:red-500
```

Rationale:

- `bg-*` clearly belongs to generated `background-image` assembly。
- `border-*` clearly belongs to generated `border-image-source` assembly。
- Surface becomes the leading owner instead of a trailing scope segment。
- Prefix grouping improves scanning,autocomplete and Storybook token grouping。
- Slash remains available for a second targeting axis instead of mixing surface and type in one slot。

## 3. Slash Reserved For Gradient Type

Candidate type-qualified forms:

```txt
bg-g-to/linear:right
bg-g-at/radial:center
bg-g-from/conic:45deg

border-g-0-at/linear:50%
border-g-0-at/conic:180deg
border-g-5/conic:none
```

The suffix identifies gradient family,not surface:

```txt
/linear
/radial
/conic
```

Open decision:base family suffixes may either include their repeating variants or require exact `/repeating-linear`、`/repeating-radial`、`/repeating-conic` forms。The shorter base-family model is preferred for discussion because component applicability is otherwise identical。

## 4. Candidate Lookup Model

To avoid a four-dimensional precedence lattice,the smallest candidate lookup is:

```txt
same surface + same type
-> same surface,unqualified
-> global component
-> surface default / omitted CSS part
```

Example for a background conic gradient:

```txt
bg-g-at/conic:center
-> bg-g-at:center
-> g-at:center
-> omitted/default
```

This candidate does not provide global type-qualified forms such as:

```txt
g-at/conic:center
g-0-at/linear:50%
```

Allowing both global type and surface type would introduce four competing states:

```txt
surface + type
surface only
type only
global
```

That model is possible,but its cross-axis precedence is harder for users,LLMs and merge logic to predict。It should not be added without a demonstrated use case。

## 5. Merge And Conflict Requirements

- Global `g-*` and surface-prefixed `bg-g-*` / `border-g-*` do not delete each other。
- Surface unqualified and surface+type qualified components do not delete each other;assembly selects the more specific state。
- Same surface,type,component uses ordinary later-token-wins behavior。
- `to` and `angle` continue competing only inside the same linear target。
- Stop field conflicts remain field-level within the same surface,type,index and field。
- `none` conflicts only with fields at the same surface,type and index。
- A type-qualified token for a non-active type remains invisible;it must not affect the active type。
- Background and border components remain independent source states。
- Standalone component tokens remain invisible without an active surface type。

## 6. Indexed Stops

Surface-first migration applies uniformly to stop fields and deactivation:

```txt
g-0-color/bg:*      -> bg-g-0-color:*
g-0-at/bg:*         -> bg-g-0-at:*
g-5/bg:none         -> bg-g-5:none

g-0-color/border:*  -> border-g-0-color:*
g-0-at/border:*     -> border-g-0-at:*
g-5/border:none     -> border-g-5:none
```

If type qualification is accepted,it must apply to each indexed field:

```txt
bg-g-0-color/linear:teal-500
bg-g-0-at/linear:0%
bg-g-0-at/conic:0deg
bg-g-5/conic:none
```

Type-qualified `none` only disables that stop for the matching surface+type。A surface-level field can remain available for other types。

## 7. Open Questions

- Are `/linear`、`/radial` and `/conic` optional overrides or required on type-specific components?
- Do base family suffixes include repeating variants?
- Are global type-qualified forms intentionally omitted?
- Does an inactive type-qualified component persist as dormant same-element state?
- When both `bg-g-0-at:50%` and `bg-g-0-at/conic:180deg` exist,does the conic field override only position while inheriting surface/global color?
- Should Storybook group tokens by global、background、border,then type?
- Are old `/bg` and `/border` forms removed directly or temporarily accepted during migration?

## 8. Non-Goals

- No implementation in this discussion。
- No change to generated gradient CSS semantics、defaults、supported types or source-owner behavior。
- No change to mask gradient discussion or `mask-g-*`。
- No change to sizing or spacing rules。
- No new surface aliases such as `background`、`b` or `bd`。

## 9. Next Step

First decide whether type qualification is needed immediately or only reserved syntax。If it is needed,accept one lookup order and define repeating-family semantics before writing a spec。Only after the discussion is approved should the accepted gradient spec、rules、merge plugin、tests、Storybook、generated vocabulary、docs、VS Code preview and external skill migrate together。
