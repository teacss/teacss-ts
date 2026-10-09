# Current contract and proposals

## Current contract

[TeaCSS v0](v00-teacss.md) is the single consolidated record of implemented
syntax, architecture, and behavior. Git history retains superseded proposals.

## Proposals

| Target | Proposal | Status |
| --- | --- | --- |
| 0.6.1 | [Naming, logical layout, and commons](v0.6.1-standard-logical-axes.md) — unify Standard names; add logical dividers and correct per-axis output; add physical `dimensions:` and logical `size:` with min/max variants and cumulative Classes coverage; unify Official families, parts and dependent variants; define 22 commons including complete inline modes, content inline bounds and four surface presets, plus text and Stat-part renames. | TeaCSS implemented, verified and included in the published v0 contract. Astrosim migration is a separate task. |
| 0.6.2 | [Global html colors and spacing scaling](v0.6.2-role-color-schemes.md) — CSS lists define built-in choices and emitted mappings; seven roles, data-css-appearance and mode aliases act only on html; plain root selectors replace nested color scopes; `--scaling` controls `--spacing` and default distance scales. | Implemented, verified and published; three completed specs. |
| 0.6.3 | [Official cross-framework styles](v01-official-cross-framework-styles.md) — share CSS through Official shortcuts; Astro and React maintain independent recipes. Add shadow focus and independent overlay content with explicit adapter boundaries. | Implemented, verified and published; three completed specs, browser matrices and performance records. Table/Sheet and consumer migrations deferred. |
| 0.6.7 | [Official background patterns and gradient boundaries](v02-official-background-patterns.md) — provide twelve `bg-pattern-*` background-image geometries; exclude letter-grid, fading-hatch and both mask patterns; define line-grid as transparent horizontal lines; retain framework recipes and complete gradient designs. | Done; TeaCSS 0.6.7 published to npm and VS Code Marketplace, Storybook verified, and Aster source merged after real TeaCSS package acceptance. New Teasim publication remains separate; see the execution plan. |
| 0.6.9 | [Official geometry fixes and two structure families](v04-official-geometry-and-structure.md) — recentre `chevron-*` and breadcrumb separators, resolve popover placements with `self-` keywords and axis-only margins, add `focus-shadow-within` and physical `sheet--top/right/bottom/left`; Astra's color compositions stay local. | Done; published in TeaCSS 0.6.9 to npm and VS Code Marketplace. |
| 0.7.2 | [Data-dense color principles](v05-enterprise-data-color-profile.md) — a color budget (brand `lime` as the single signal plus four state roles), lightness-based surface layering with the page below panels, neutral on the full Radix 12-step layout, signal roles limited to a few Blueprint-style forms with a `000` step per family for text on the brand face, a dense-UI usage table, charts written directly in color families rather than roles, and contrast assertions in the browser matrix. Five light 900, two dark 850 and the orange 800 values darken for contrast. | Published in 0.7.2. |
| 0.7.2 | [Dense layout: typography, spacing and sizing](v06-enterprise-dense-layout-profile.md) — keep every scale, fix the combinations: a usage table for type sizes and leading, everything on the 4px grid, three control heights (36 touch, 32 default, 24 compact) and a 32px table row, Official radii tightened to 4/3/8 with `--radius-factor` kept as the only shape knob, Chinese font fallbacks in the Standard stacks, and `--scaling` removed because `--spacing`, the root font size and browser zoom already scale everything. | Published in 0.7.2. Removing `--scaling` is a breaking change the user placed in 0.7.2. |
| Next | [Official state looks](v07-official-state-looks.md) — Official gains trigger-free `look-*` shortcuts (dimmed, pressed, faded, faded-down) that describe a state's appearance and carry only motion and forced-colors guards; consumers attach their own framework condition (`look-dimmed@data-disabled`). `control-disabled`, `field-disabled` and `press-scale`, whose whole content is a look bound to a native trigger, are removed with no alias; the component motion modifiers are recomposed from the looks with byte-identical CSS, proven by a prototype on the current engine. Accessibility guards and `@sm` geometry stay embedded. | Accepted on 2026-10-09, names and the no-compatibility-layer removal included; [spec](../specs/official-state-looks.md) accepted. Not implemented; the removal is breaking and the version is the user's call. |
| Storybook | [In-page learning with the existing sidebar](v03-storybook-in-page-learning.md) — preserve every existing navigation leaf and story ID across all four roots; teach usage and effects through in-page scenarios, synchronized controls/code, and complete references. | Direction accepted for specification; [five implementation drafts](../specs/index.md#in-page-learning--implementation-drafts) define the rollout. Not implemented. |

The 0.6.1 migration must update all affected TeaCSS and Astrosim source,
call sites, generated artifacts, tests, documentation, and Skills together.
Old Standard and listed Official names are removed, not retained as deprecated
accepted forms. Completion requires both repositories to be migrated and verified;
a documentation update alone is not a code upgrade.

Proposals are not shipped contracts. Before implementation, record the complete
approved contract in `docs/specs/`; update the current contract only when the
behavior is implemented.
