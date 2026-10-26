---
status: done
---

# Official numbered typography

Implemented in 0.6.3. Status: done, including the Classes grouping
extension below. Typography CSS was introduced in 0.6.2 and published with 0.6.x.

## Contract

Register eighteen static shortcuts in Official commons `typography`:
`text-1x…text-9x` and `heading-1x…heading-9x`. Standard supplies their atomic
rules and existing scales. Both families set only `font-size`, `letter-spacing`
and `line-height`; applications choose weight, family, color, wrapping and HTML
semantics. Existing semantic text shortcuts retain their behavior.

For N=1…9, `text-Nx` expands to `font-size:Nx letter-spacing:Nx line-height:Nx`.
`heading-Nx` uses the same font size and letter spacing, with this line height:

| Heading | `line-height:` value | Default px |
| --- | --- | --- |
| `heading-1x` | `1x` | 16 |
| `heading-2x` | `[calc(var(--spacing)*4.5)]` | 18 |
| `heading-3x` | `[calc(var(--spacing)*5.5)]` | 22 |
| `heading-4x` | `3x` | 24 |
| `heading-5x` | `4x` | 26 |
| `heading-6x` | `6x` | 30 |
| `heading-7x` | `7x` | 36 |
| `heading-8x` | `8x` | 40 |
| `heading-9x` | `9x` | 60 |

Defaults assume root 16px and `--spacing:4px`. The two additional heading
lengths follow spacing and its scaling chain; all other metrics retain their
listed theme references. Custom `lineHeight.3x`, for example, affects `text-3x`
and `heading-4x`. A direct `line-height:*` utility overrides the shortcut.

Reference: [Radix typography tokens](https://github.com/radix-ui/themes/blob/main/packages/radix-ui-themes/src/styles/tokens/typography.css)
and [Heading implementation](https://github.com/radix-ui/themes/blob/main/packages/radix-ui-themes/src/components/heading.css),
checked 2026-09-28. Radix's extra heading tracking defaults to zero, so heading
and text tracking match. TeaCSS keeps its existing 36px font-size 8x.

## Classes grouping

Official retains ownership and the existing bare names. Classes recognizes only
the eighteen exact `text-[1-9]x` / `heading-[1-9]x` keywords as one mutually
exclusive typography group. Both families replace the same three metrics.
This is a fixed built-in group, without runtime preset loading, shortcut
expansion, registration APIs or application recipe sharing.

Within the same ordered condition sequence, later equal-importance tokens win;
important tokens win over ordinary tokens in either input order. Conditions
continue using existing language-tag normalization. Preserve the winning token's
original spelling and position. The public `cn` and recipe paths share this rule.

```ts
cn("text-3x", "text-5x"); // "text-5x"
cn("heading-3x", "heading-5x"); // "heading-5x"
cn("text-3x", "heading-5x"); // "heading-5x"
cn("heading-5x", "text-3x"); // "text-3x"
cn("text-3x!", "heading-5x"); // "text-3x!"
cn("text-3x@sm", "heading-5x@sm"); // "heading-5x@sm"
cn("text-3x", "text-5x@sm"); // "text-3x text-5x@sm"
```

Atomic `font-size:`, `letter-spacing:` and `line-height:` remain independent
and are retained in either order. Their CSS layer, conditions and importance
determine overrides; `cn` does not expand or partially rewrite shortcuts.
Even all three atomic overrides do not remove the numbered token. Semantic
Official names (`text-body`, `text-control`, `heading-inherit`, etc.), unregistered
steps, application shortcuts and colon declarations remain outside this group.

Implementation is local to Classes keyword classification. Tests cover the exact
eighteen-name boundary, both families, ordering, importance, ordered conditions,
group syntax, recipe defaults/variants/caller overrides and independent atomics.
Official CSS output, Standard rules and the generated Standard/Icons pair policy
stay unchanged. Check runtime performance and existing consumer size budgets.

Verification commands:

```sh
bun test packages-engine/classes
bun test packages-presets/preset-official/tests/typography.test.ts
bun run bench:classes --check-equivalence
bun run verify
```

## Acceptance

- All eighteen classes emit exactly their three declarations and resolve only
  when Official and the needed Standard rules are enabled; no implicit media rule.
- Suffix conditions, importance and direct metric overrides work normally.
- On-demand preflight follows only consumed variables, including spacing for
  heading steps 2/3; disabling preflight leaves variables application-owned.
- Browser checks cover every step, custom scale values, root text-size changes,
  spacing scaling, responsive/hover conditions, layers and optimized output.
- Storybook shows all nine text/heading pairs with complete scan-visible tokens;
  docs and published Skills explain the distinct scaling references.
