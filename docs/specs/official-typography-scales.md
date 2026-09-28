# Official numbered typography

Workspace version: 0.6.2. Status: implemented; npm publication is separate.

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
