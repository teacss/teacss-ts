# Sizing and Spacing Review Lock

- The `@teacss/preset-standard` sizing and spacing rule families have been manually checked by the user and are considered approved.
- Treat `packages-presets/preset-standard/src/rules/sizing.ts` and `packages-presets/preset-standard/src/rules/spacing.ts` as review-locked rule surfaces.
- Before changing sizing or spacing rule behavior, vocabulary, emitted CSS, tests, generated Storybook reference content, or docs that redefine those rule contracts, ask the user for explicit approval.
- 2026-07-06: the user explicitly approved implementing `v00.01-spacing-sizing-axis-aliases.md` and `v00.03-inset-spacing-axis-migration.md`; after that migration, keep the updated sizing/spacing contract review-locked.
- 2026-07-06: the user explicitly asked to reimplement v00.01 and v00.03 around the global logical `x/y` axis shorthand idea. The updated implementation is now part of the review-locked sizing/spacing contract.
- 2026-07-06: the user explicitly asked to implement `v00.01-spacing-sizing-axis-aliases.md` with hyphen-separated spacing family tokens such as `p-x:` / `m-x:` instead of old compact `px:` / `mx:` tokens. Keep this updated contract review-locked after implementation.
