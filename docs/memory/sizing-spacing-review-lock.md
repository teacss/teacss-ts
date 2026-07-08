# Sizing and Spacing Review Lock

- The `@teacss/preset-standard` sizing and spacing rule families have been manually checked by the user and are considered approved.
- Treat `packages-presets/preset-standard/src/rules/sizing.ts` and `packages-presets/preset-standard/src/rules/spacing.ts` as review-locked rule surfaces.
- Before changing sizing or spacing rule behavior, vocabulary, emitted CSS, tests, generated Storybook reference content, or docs that redefine those rule contracts, ask the user for explicit approval.
- 2026-07-06: the user explicitly approved implementing `v00.01-spacing-sizing-axis-aliases.md` and `v00.03-inset-spacing-axis-migration.md`; after that migration, keep the updated sizing/spacing contract review-locked.
- 2026-07-06: the user explicitly asked to reimplement v00.01 and v00.03 around the global logical `x/y` axis shorthand idea. The updated implementation is now part of the review-locked sizing/spacing contract.
- 2026-07-06: the user explicitly asked to implement `v00.01-spacing-sizing-axis-aliases.md` with hyphen-separated spacing family tokens such as `p-x:` / `m-x:` instead of old compact `px:` / `mx:` tokens. Keep this updated contract review-locked after implementation.
- 2026-07-07: the user explicitly asked to revise v00.01, v00.03, and v00.05 around the new direction convention: `x/y` are logical axes; `s/e/u/d` are inline-start / inline-end / block-start / block-end logical edges. After implementation, spacing and inset logical edge tokens are `p-s:` / `p-e:` / `p-u:` / `p-d:`, `m-s:` / `m-e:` / `m-u:` / `m-d:`, and `inset-s:` / `inset-e:` / `inset-u:` / `inset-d:`. Old `xs` / `xe` / `ys` / `ye` edge forms remain removed with no compatibility alias.
- 2026-07-08: the user explicitly asked to delete inset physical edge aliases `inset-t:` / `inset-r:` / `inset-b:` / `inset-l:`. This was later superseded.
- 2026-07-08: the user later asked to restore the inset physical edge tokens for consistency. Current contract: `inset-t:` / `inset-r:` / `inset-b:` / `inset-l:` are supported and conflict on real CSS footprints `top` / `right` / `bottom` / `left`.
- 2026-07-08: the user explicitly asked to delete direct positioned-edge tokens `top:` / `right:` / `bottom:` / `left:` with no compatibility handling. Physical positioned edges must use `inset-t:` / `inset-r:` / `inset-b:` / `inset-l:`.
