# Token Syntax

This spec locks the core TeaCSS token syntax that should be covered by parser, generator, and preset tests.

## Status

Implemented behavior, based on the v0 atomic language and current usage guide.

## Contract

A class token has this shape:

```txt
(property:value | keyword)[!](@cond)*
```

TeaCSS uses colon syntax. The first depth-0 `:` separates property from value.

```txt
p:4
bg:red-06
m:-2
```

A token without a depth-0 `:` is a bare keyword and must be matched by a static rule.

```txt
flex
hidden
border-box
```

## Requirements

### Colon separator

- Split `property:value` on the first depth-0 `:`.
- Do not split on `:` inside `()` or `[]`.
- Keep the value as authored except where a rule intentionally normalizes it.

Examples:

```txt
w:calc(100%-1rem)
content:[attr(data-label)]
bg:[linear-gradient(red,blue)]
```

### Important suffix

- `!` directly after the value marks the emitted declarations as `!important`.
- `!` inside a condition means condition negation only when it appears after `@`.

Examples:

```txt
bg:red-06!
bg:red-06!@hover
bg:red-06@!disabled
```

### Condition axis

- `@cond` segments attach conditions relative to the styled element.
- Multiple `@cond` segments are AND conditions.
- Selector conditions should normalize to selector-first output.

Examples:

```txt
bg:red-06@hover
p:4@md
text:white@>li:hover
rotate:90@_svg@group-hover@md
```

### Literal regions

- `()` is a CSS function or query literal region.
- `[]` is an arbitrary value or arbitrary selector literal region.
- Operators inside literal regions do not participate in normal token parsing.
- In `[]`, `_` represents a space and `\_` represents a literal underscore.

Examples:

```txt
w:calc(100%-1rem)
border:[1px_solid_red]
content:["hello_world"]
@[.parent_&]
```

### Grouping

- `{decl;decl;…}` is local grouping.
- A trailing `@cond` after `}` distributes to each declaration in the group.
- Grouping emits no CSS itself; it expands into atomic tokens before generation.

Example:

```txt
{bg:red-06;text:white;p:4}@hover
```

Expands to:

```txt
bg:red-06@hover text:white@hover p:4@hover
```

## Expected Verification

When this behavior changes, run the relevant targeted tests first, then broader checks:

```bash
bun test
bun run test:rules
bun run build
```

Parser-focused changes should include tests for:

- depth-0 colon splitting;
- important suffix vs condition negation;
- multiple `@cond` segments;
- literal regions with `:` / `@` / `!` / `/` / `_`;
- group expansion.

## Acceptance Criteria

- Implemented syntax remains consistent with `docs/usage.md`.
- Proposal details in `docs/proposals/proposal-v0.md` are either reflected here or clearly marked as proposal-only.
- Public behavior changes update nearby tests and agent-facing docs.
- No preset vocabulary is hard-coded into `@teacss/core` parser behavior.
