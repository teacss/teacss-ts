# @teacss/cn

Merge TeaCSS class names. `clsx`-style **join** of conditional inputs + **semantic merge**: when two classes set the same property under the same conditions, the later one wins — so a `class` prop can override a component's base classes predictably.

```ts
import { createCn, standardConflicts } from "@teacss/cn";

const cn = createCn({ conflicts: standardConflicts });

cn("p:4 flex", isActive && "p:8");   // → "flex p:8"   (p:8 overrides p:4)
cn("p:4", "px:8");                   // → "p:4 px:8"   (left/right override; top/bottom keep)
cn("flex", "hidden");                // → "hidden"     (both set display)
cn`bg-color:red-500 ${err && "bg-color:amber-500"}`;
```

## Why it's small

`tailwind-merge` needs a big hand-maintained conflict table because Tailwind dispatches by value and has alias spellings. TeaCSS's **prefix↔property bijection** means the prefix *is* the conflict group for every `property:value` token — no table needed. Only two tails need metadata, and both are tiny: bare keywords (`flex` → `display`) and shorthand/longhand overlaps (`p` vs `px`). That's what `standardConflicts` carries.

## Overlap resolution (precise by default)

shorthand and longhand partially overlap; `cn` resolves them by **property-set containment** — a token is dropped only when a *later* token fully covers its properties. This keeps both classes when they don't fully overlap:

```ts
cn("p:4", "px:8");   // "p:4 px:8"  — px can't cover p → both kept (top/bottom 4, left/right 8)
cn("px:8", "p:4");   // "p:4"       — p covers px → px dropped
cn("px:4", "py:8");  // "px:4 py:8" — disjoint axes
```

Pass `overlap: "symmetric"` for the simpler (lossy) `tailwind-merge` rule where the last token in a group wins outright.

## API

```ts
cn(...inputs: ClassValue[]): string          // also: cn`…` tagged template
createCn(options?: CnOptions): Cn
```

- **`cn`** (default export) is zero-config: it merges same-prefix and identical-keyword tokens only. Pass `conflicts` for keyword + overlap awareness.
- **`createCn(options)`** — `conflicts`, `overlap` (`"precise"` | `"symmetric"`), `plugins`, `cache` (`{ max }` | `false`).
- Output preserves **input order** (the surviving token stays at its position). `cn` does not reorder — editor-time cascade sorting is `teacss sort`'s job.

`ClassValue` = string | number | bigint | array | `{ class: truthy }` dict | falsy (all clsx forms).

## Plugins

```ts
createCn({ plugins: [
  { name: "strip", tokens: (list) => list.filter((t) => t !== "debug") },
  { name: "data",  group: (t) => (t.prefix.startsWith("data-") ? "data" : null) },
]});
```

`tokens` rewrites the token list; `group` overrides a token's conflict atom(s).

## Status

v1 covers the highest-traffic overlap families (padding, margin, inset, gap) + display/position keywords. Auto-deriving the full table from preset rule metadata, a preset subexport, and call-site template caching are follow-ups — see spec `docs/specs/v00.48-class-resolution.md`.
