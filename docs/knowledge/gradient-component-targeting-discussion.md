# Gradient Component Targeting Discussion

状态:implemented

日期:2026-07-10

关联:

- [Gradient assembly spec](../specs/v00.01-gradient-assembly.md)
- [Gradient surface components spec](../specs/v00.02-gradient-surface-components.md)
- [Gradient stop explicit-field syntax](gradient-stop-explicit-fields.md)

Generated background/border gradient components 现在保留 `g-*` 作为 background 与 border 共用的全局组件层,并使用 `bg-g-*` / `border-g-*` 作为 surface-specific override。Indexed stop position 显式拆分为 `offset` / `angle`，两种 domain 可以在同一 index 共存。本文不规定 slash namespace 的未来用途。

## 1. Current Syntax

当前 component shape:

```txt
g-<component>:<value>
bg-g-<component>:<value>
border-g-<component>:<value>
```

Examples:

```txt
g-to:right
bg-g-to:right
border-g-to:right

g-0-color:teal-500
bg-g-0-color:teal-500
border-g-0-color:red-500
bg-g-5-offset:50%
border-g-5-angle:180deg
bg-g-5:none
```

`bg-g-*` 与 `border-g-*` 表达 surface-specific override。Effective lookup 是 surface override -> global component -> surface default。

## 2. Confirmed Surface-First Syntax

Migration mapping:

| Removed | Current |
|---|---|
| `g-to/bg:right` | `bg-g-to:right` |
| `g-angle/border:45deg` | `border-g-to:45deg` |
| `g-0-color/bg:teal-500` | `bg-g-0-color:teal-500` |
| `g-0-at/bg:20px` | `bg-g-0-offset:20px` |
| `g-0-at/border:0deg` | `border-g-0-angle:0deg` |
| `g-5/bg:none` | `bg-g-5:none` |

Global forms remain reusable by both surfaces:

```txt
g-to:right
g-to:45deg
g-0-color:teal-500
g-0-offset:0%
g-0-angle:0deg
g-5:none
```

`g-to:*` 是 linear direction 的唯一公共入口，同时接受 side/corner 与带单位 angle。独立的 `g-angle:*` 不再保留，避免同一个组件存在两套命名。Indexed stop 的 `g-<index>-angle:*` 表达 conic stop 位置，语义不同，继续保留。

Surface-specific forms use an explicit owner prefix:

```txt
bg-g-to:right
bg-g-0-color:teal-500

border-g-to:right
border-g-0-color:red-500
```

Surface-prefixed forms are overrides,not replacements for the global layer:

```txt
g-to:right
```

When background and border both use a compatible gradient type,the token above supplies `to:right` to both assemblies。A surface can diverge without duplicating the other surface:

```txt
g-to:right
bg-g-to:left
```

Effective background value is `left`;effective border value remains the shared `right`。

Rationale:

- `bg-*` clearly belongs to generated `background-image` assembly。
- `border-*` clearly belongs to generated `border-image-source` assembly。
- Surface becomes the leading owner instead of a trailing scope segment。
- Prefix grouping improves scanning,autocomplete and Storybook token grouping。
- Shared `g-*` components avoid duplicating identical background and border configuration。

## 3. Type Qualification Is Deferred

This discussion does not reserve `/` for gradient type。Forms such as the following are not part of the candidate:

```txt
bg-g-to/linear:right
bg-g-at/radial:center
bg-g-from/conic:45deg
```

Type qualification should be introduced only if a concrete requirement needs multiple type-specific component states on the same surface。At that point,`/linear`、a type prefix,or another shape can be compared without treating the slash form as pre-approved。

## 4. Confirmed Lookup Model

The lookup remains:

```txt
same surface override
-> global component
-> surface default / omitted CSS part
```

Example:

```txt
g-to:right
bg-g-to:left
```

Effective lookup:

```txt
background: bg-g-to:left -> g-to:right -> default
border:     border-g-to:<absent> -> g-to:right -> default
```

This preserves the original role of `g-to:*` and other global components:one declaration can feed both assemblies,while surface-prefixed declarations opt into divergence。

## 5. Internal CSS Naming

The internal stop-position dimensions now use semantic names:

```txt
offset
angle
```

`offset` means the length-percentage domain used by linear and radial gradients。`angle` means the angle-percentage domain used by conic gradients。A percentage is valid in either domain but stays in the explicitly named field。

Implemented internal property mapping:

| Previous | Current |
|---|---|
| `--T-g-5-at-distance` | `--T-g-5-at-offset` |
| `--T-g-5-distance` | `--T-g-5-offset` |
| `--T-g-bg-5-at-distance` | `--T-g-bg-5-at-offset` |
| `--T-g-border-5-distance` | `--T-g-border-5-offset` |

The mapping applies uniformly to indexes `0` through `9`,global state and both surface scopes。`angle` names remain unchanged。Internal TypeScript dimension identifiers、CSS custom properties and tests use `offset` / `angle`,not `lp` / `ap` / `length` / `distance`。

New public tokens write the renamed but semantically equivalent state:

```txt
bg-g-5-offset:20px      -> --T-g-bg-5-at-offset / --T-g-bg-5-offset
border-g-5-angle:180deg -> --T-g-border-5-at-angle / --T-g-border-5-angle
border-g-5:none         -> --T-g-border-5-offset / --T-g-border-5-angle
```

The internal owner order remains `--T-g-bg-*` and `--T-g-border-*`;do not introduce `--T-bg-g-*` or `--T-border-g-*`。Internal names unrelated to the stop-position dimension also remain unchanged。

The following behavior is frozen:

- Existing `@property` registration semantics、`inherits:false` behavior and absence of theme-dependent initial values。
- Existing scoped -> global -> default fallback chains。
- Linear/radial `offset` and conic `angle` stop-state split。
- Existing assembly output structure、defaults and source-owner behavior。

The position-field merge behavior intentionally changes:same-index `offset` and `angle` no longer conflict。

## 6. Merge And Conflict Requirements

- Global `g-*` and surface-prefixed `bg-g-*` / `border-g-*` do not delete each other。
- Same surface and component uses ordinary later-token-wins behavior。
- `to` and `angle` continue competing only inside the same linear surface target。
- Stop field conflicts remain field-level within the same surface,index and field。
- `none` conflicts only with fields at the same surface and index。
- Background and border components remain independent source states。
- Standalone component tokens remain invisible without an active surface type。

## 7. Indexed Stops

Surface-first migration applies uniformly to stop fields and deactivation:

```txt
g-0-color/bg:*      -> bg-g-0-color:*
g-0-at/bg:20px      -> bg-g-0-offset:20px
g-5/bg:none         -> bg-g-5:none

g-0-color/border:*  -> border-g-0-color:*
g-0-at/border:0deg  -> border-g-0-angle:0deg
g-5/border:none     -> border-g-5:none
```

Global indexed fields remain reusable by both surfaces。For example,`g-0-color:teal-500` supplies the same stop color to background and border unless `bg-g-0-color:*` or `border-g-0-color:*` overrides it。

### Effective field and activity lookup

For each indexed field,the effective lookup remains:

```txt
same-surface field
-> global field
-> index default
```

The active stop fragment follows the same surface-first fallback。Global and surface-specific stop state use separate merge groups and do not delete each other,regardless of their token order。The required outcomes include:

| Tokens | Background | Border |
|---|---|---|
| `g-5:none bg-g-5-color:red-500` | index 5 active with red | index 5 disabled |
| `g-5-color:red-500 bg-g-5:none` | index 5 disabled | index 5 active with red |
| `g-5-color:red-500 bg-g-5-color:blue-500` | index 5 active with blue | index 5 active with red |

A surface-specific authored field reactivates that stop for its surface even when the global stop is disabled。A surface-specific `none` disables only that surface and leaves the global state available to the other surface。

Within the same scope,index and condition,`none` conflicts with `color`、`offset` and `angle`;the later token wins:

```txt
bg-g-5:none bg-g-5-color:red-500  -> background index 5 active
bg-g-5-color:red-500 bg-g-5:none  -> background index 5 disabled
```

Different fields at the same scope and index coexist,so color、offset and angle can be authored independently。

### Type-sensitive position activation

The position-state split is explicit:

- `color` activates both `offset` and `angle` stop fragments。
- `offset` accepts length-percentage and activates only linear/radial stop state。
- `angle` accepts angle-percentage and activates only conic stop state。
- Percentage and CSS-variable positions stay in the explicitly named field。

Therefore shared state can have different visible effects on different active surface types:

```txt
bg-gradient:linear
border-gradient:conic
g-5-offset:20px
g-5-angle:180deg
```

Index 5 uses `20px` in the background linear gradient and `180deg` in the border conic gradient。Both tokens survive merging。

Indexes `0` and `9` remain active by default;indexes `1` through `8` require an effective authored field。Global or surface-specific `none` can still disable either endpoint under the same scope rules。

## 8. Migration Contract

The migration is a direct cutover:

- Only `bg-g-*` and `border-g-*` surface-specific forms are recognized。
- Old `g-*/bg:*` and `g-*/border:*` scoped forms are removed in the same change。
- No compatibility aliases、deprecation window、warning-only parser path or dual-syntax merge behavior is provided。
- Old scoped forms must have negative matching coverage so they cannot silently keep working。
- Repository-owned rules、merge behavior、tests、Storybook、generated vocabulary、docs、VS Code preview and external skill migrate atomically。
- Global gradient components remain unchanged;the indexed `g-<index>-at:*` field is removed together with its scoped forms。
- Release notes must identify the indexed-field split as a breaking public syntax change and provide a mechanical old-to-new mapping based on the value domain。

Because old scoped forms are invalid after cutover,an old and new form never compete in the merger。Only new forms participate in surface-level conflict resolution。

## 9. Deferred Topics

- Type-qualified component state 是否需要,留待具体需求出现后另行讨论。
- Future qualifier shape 与 precedence model 不属于当前命名变更。
- Storybook 在实施时按 global、background、border 展示现有能力,不引入新的分组语义。

## 10. Non-Goals

- No implementation in this discussion。
- No change to generated gradient CSS semantics、defaults、supported types or source-owner behavior。
- No change to mask gradient discussion or `mask-g-*`。
- No change to sizing or spacing rules。
- No new surface aliases such as `background`、`b` or `bd`。
- No reservation of `/` for gradient type or any other future syntax。
- No fallback-chain、assembly、source-owner or merge-behavior changes beyond the approved identifier replacements。

## 11. Result

[Gradient surface components spec](../specs/v00.02-gradient-surface-components.md) 已实施。Rules、merge plugin、tests、Storybook、generated vocabulary、docs、VS Code preview 与 external skill 已迁移到三层命名。Type qualification 仍是由具体需求驱动的独立未来讨论。
