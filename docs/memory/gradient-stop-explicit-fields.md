# Gradient stops use explicit fields

Status: accepted and implemented

## Context

The previous `g-<index>:<color>_<position>` shorthand combined two independently meaningful fields and used a different index shape from the canonical vocabulary.

## Decision

Gradient stops expose `g-<index>-color:<color>`, `g-<index>-position:<length-percentage>`, `g-<index>-angle:<angle-percentage>`, and `g-<index>:none` for indexes `1` through `9`, including surface overrides such as `border-g-1-color:red-500` and `border-g-5:none`. The index is a separate dash-delimited segment. `position` serves linear/radial gradients and `angle` serves conic gradients; percentage and CSS-variable values stay in the explicitly named domain. Combined stop tokens, compact indexes such as `g1-color:*`, and the former `g-<index>-at:*` field are not part of the target contract. Index `1` is the first endpoint at `0%`, index `5` is the middle anchor at `50%`, and index `9` is the last endpoint at `100%`; indexes `2` through `8` otherwise retain their tens-percentage defaults. Normal two-stop gradients may omit explicit position tokens.

## Consequences

- Stop color, position, and angle are independently readable, generated, validated, and merged.
- A non-default stop position uses a second token; default endpoint positions need no position token.
- Position and angle can coexist at the same index and scope without cross-unit merge conflicts.
- Middle stops are present when an explicit field is authored and are omitted by leaving every field unauthored.
- Any stop, including index `1` or `9`, can be explicitly disabled; `none` conflicts with fields at the same index and scope under merging.
- The runtime, tests, generated vocabulary, Storybook, docs, and published TeaCSS skill migrated together; the old syntax is removed.

## Alternatives considered

- Keep `g-1:<color>_<position>` for brevity: rejected because it hides two fields behind delimiter parsing.
- Keep `g1-color:*` and `g1-at:*`: rejected because separating the index with a dash makes the token structure clearer.
- Keep one unit-inferred `g-<index>-at:*` field: rejected because length and angle values need independent ownership and merge behavior.
- Retain both spellings permanently: rejected because multiple public spellings reduce predictability.
