# Gradient stops use explicit fields

Status: accepted and implemented

## Context

The previous `g-<index>:<color>_<position>` shorthand combined two independently meaningful fields and used a different index shape from the canonical vocabulary.

## Decision

Gradient stops expose `g-<index>-color:<color>`, `g-<index>-at:<position>`, and `g-<index>:none` for indexes `0` through `9`, including surface overrides such as `border-g-0-color:red-500` and `border-g-5:none`. The index is a separate dash-delimited segment. Combined stop tokens and compact indexes such as `g0-color:*` are not part of the target contract. Endpoint positions default to `0%` and `100%`, so normal two-stop gradients may omit `g-0-at:0%` and `g-9-at:100%`.

## Consequences

- Stop color and position are independently readable, generated, validated, and merged.
- A non-default stop position uses a second token; default endpoint positions need no position token.
- Middle stops are present when an explicit field is authored and are omitted by leaving both fields unauthored.
- Any stop, including index `0` or `9`, can be explicitly disabled; `none` conflicts with fields at the same index and scope under merging.
- The runtime, tests, generated vocabulary, Storybook, docs, and published TeaCSS skill migrated together; the old syntax is removed.

## Alternatives considered

- Keep `g-0:<color>_<position>` for brevity: rejected because it hides two fields behind delimiter parsing.
- Keep `g0-color:*` and `g0-at:*`: rejected because separating the index with a dash makes the token structure clearer.
- Retain both spellings permanently: rejected because multiple public spellings reduce predictability.
