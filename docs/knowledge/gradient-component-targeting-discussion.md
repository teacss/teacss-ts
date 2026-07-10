# Gradient Component Targeting Discussion

状态:discussion / not approved / no implementation

日期:2026-07-10

关联:

- [Gradient assembly spec](../specs/v00.01-gradient-assembly.md)
- [Gradient stop explicit-field syntax](gradient-stop-explicit-fields.md)

本文讨论 generated background/border gradient components 的 public token naming。目标是保留 `g-*` 作为 background 与 border 共用的全局组件层,并把 surface-specific override 从 slash suffix 移到 prefix。内部 stop position 维度同时从 `lp` / `ap` 展开为 `length` / `angle`;除这些名称外,运行行为不变。本文不规定 slash namespace 的未来用途,也不修改 accepted spec 或当前实现。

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

Global forms remain unchanged and are reusable by both surfaces:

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

## 4. Candidate Lookup Model

The smallest candidate lookup is:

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

## 5. Internal CSS Naming And Behavioral Equivalence

This decision supersedes the earlier plan to keep every internal property name unchanged。The internal stop-position dimensions use full semantic names:

```txt
lp -> length
ap -> angle
```

`length` continues to mean the length-percentage domain used by linear and radial gradients。`angle` continues to mean the angle-percentage domain used by conic gradients。A percentage remains valid in both domains。

Required internal property mapping:

| Current | Candidate |
|---|---|
| `--T-g-5-at-lp` | `--T-g-5-at-length` |
| `--T-g-5-at-ap` | `--T-g-5-at-angle` |
| `--T-g-5-lp` | `--T-g-5-length` |
| `--T-g-5-ap` | `--T-g-5-angle` |
| `--T-g-bg-5-at-lp` | `--T-g-bg-5-at-length` |
| `--T-g-bg-5-at-ap` | `--T-g-bg-5-at-angle` |
| `--T-g-border-5-lp` | `--T-g-border-5-length` |
| `--T-g-border-5-ap` | `--T-g-border-5-angle` |

The mapping applies uniformly to indexes `0` through `9`,global state and both surface scopes。Internal TypeScript dimension identifiers、CSS custom properties and tests should use `length` / `angle`,not `lp` / `ap`。

New public tokens write the renamed but semantically equivalent state:

```txt
bg-g-5-at:20px         -> --T-g-bg-5-at-length / --T-g-bg-5-length
border-g-5-at:180deg   -> --T-g-border-5-at-angle / --T-g-border-5-angle
border-g-5:none        -> --T-g-border-5-length / --T-g-border-5-angle
```

The internal owner order remains `--T-g-bg-*` and `--T-g-border-*`;do not introduce `--T-bg-g-*` or `--T-border-g-*`。Internal names unrelated to the stop-position dimension also remain unchanged。

The following behavior is frozen:

- Existing `@property` registration semantics、`inherits:false` behavior and absence of theme-dependent initial values。
- Existing scoped -> global -> default fallback chains。
- Existing linear/radial length-percentage and conic angle-percentage stop-state split。
- Existing assembly output structure、defaults、source-owner behavior and merge semantics。

Except for the public class selector and the deterministic `lp` -> `length` / `ap` -> `angle` internal identifier replacement,the emitted declarations must remain behaviorally equivalent。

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
g-0-at/bg:*         -> bg-g-0-at:*
g-5/bg:none         -> bg-g-5:none

g-0-color/border:*  -> border-g-0-color:*
g-0-at/border:*     -> border-g-0-at:*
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

Within the same scope,index and condition,`none` conflicts with both `color` and `at`;the later token wins:

```txt
bg-g-5:none bg-g-5-color:red-500  -> background index 5 active
bg-g-5-color:red-500 bg-g-5:none  -> background index 5 disabled
```

Different fields at the same scope and index coexist,so color and position can be authored independently。

### Type-sensitive position activation

The existing internal position-state split is preserved:

- `color` activates both `length` and `angle` stop fragments。
- A percentage `at` value activates both `length` and `angle`。
- A length `at` value activates only `length`,for linear and radial gradients。
- An angle `at` value activates only `angle`,for conic gradients。
- A CSS-variable position remains eligible for both `length` and `angle`,with validation deferred to CSS。

Therefore shared state can have different visible effects on different active surface types:

```txt
bg-gradient:linear
border-gradient:conic
g-5-at:180deg
```

Index 5 remains inactive for the background linear gradient and becomes active for the border conic gradient。This is shared authored state with per-type applicability,not a promise that both surfaces always render the same result。

Indexes `0` and `9` remain active by default;indexes `1` through `8` require an effective authored field。Global or surface-specific `none` can still disable either endpoint under the same scope rules。

## 8. Migration Contract

If this proposal is approved,the migration is a direct cutover:

- Only `bg-g-*` and `border-g-*` surface-specific forms are recognized。
- Old `g-*/bg:*` and `g-*/border:*` scoped forms are removed in the same change。
- No compatibility aliases、deprecation window、warning-only parser path or dual-syntax merge behavior is provided。
- Old scoped forms must have negative matching coverage so they cannot silently keep working。
- Old internal `lp` / `ap` custom-property names are replaced directly by `length` / `angle`;no internal compatibility aliases are emitted or registered。
- Repository-owned rules、merge behavior、tests、Storybook、generated vocabulary、docs、VS Code preview and external skill migrate atomically。
- Global `g-*` forms are unchanged and are not part of the removal。
- Release notes must identify the scoped-token rename as a breaking public syntax change and provide a mechanical old-to-new mapping。

Because old scoped forms are invalid after cutover,an old and new form never compete in the merger。Only new forms participate in surface-level conflict resolution。

## 9. Open Questions

- Is any type-qualified component state actually required?
- If such a requirement appears later,which qualifier shape and precedence model should be used?
- Should Storybook group tokens by global、background and border?

## 10. Non-Goals

- No implementation in this discussion。
- No change to generated gradient CSS semantics、defaults、supported types or source-owner behavior。
- No change to mask gradient discussion or `mask-g-*`。
- No change to sizing or spacing rules。
- No new surface aliases such as `background`、`b` or `bd`。
- No reservation of `/` for gradient type or any other future syntax。
- No fallback-chain、assembly、source-owner or merge-behavior changes beyond the approved identifier replacements。

## 11. Next Step

First confirm the surface-first override shape and global `g-*` reuse contract。Type qualification remains a separate future discussion driven by a concrete requirement。Only after this discussion is approved should the accepted gradient spec、rules、merge plugin、tests、Storybook、generated vocabulary、docs、VS Code preview and external skill migrate together。
