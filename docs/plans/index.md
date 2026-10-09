# Implementation plans

Plans track execution and verification. Approved behavior belongs in
[specifications](../specs/index.md); completing a plan does not establish publication.

| Plan | Status |
| --- | --- |
| [Data semantics across surfaces](data-semantics-across-surfaces.md) | Planned 2026-10-10, revised the same day for the alias statement; seven tasks, T1 (the `@custom <name> "<family>";` statement with its tests) and T2 (discipline test) can start, the spec's open questions were answered 2026-10-10, so every task can proceed in order. Implementation started from `20e75920`; evidence in the [decision log](data-semantics-decisions.tsv). |
| [Official state looks](official-state-looks.md) | Completed 2026-10-09; all 418 surviving shortcuts byte-identical, verify and browser matrices pass. Not released. |
| [Official looks, modifiers and density](official-looks-modifiers-density.md) | Completed 2026-10-09; verify and browser matrices pass, including a new density round (32/36/24 in three engines). Not released. |
| [Official dense tables and forms](official-dense-table-form.md) | Completed 2026-10-09 including the Standard dark shadow; verify and browser matrices pass with two new rounds (row heights, shadow edge contrast). Not released. |
| [Official radius rules](official-radius-rules.md) | Completed 2026-10-10; 45 story radius violations cleared, verify and browser matrices pass. Not released. |
| [Standard Alignment shorthands (0.7.0)](standard-alignment-shorthands.md) | Completed; TeaCSS 0.7.0 published from `f139b50b`, Astro and React upgraded against the published packages. |
| [Official background patterns](official-background-patterns.md) | Completed; TeaCSS 0.6.7 published, Storybook verified, and Aster migrated after real published-package consumer acceptance. |
