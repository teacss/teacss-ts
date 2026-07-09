# Gradient stops use explicit fields

Status: accepted and implemented

## Context

The previous `g-<index>:<color>_<position>` shorthand combined two independently meaningful fields and used a different index shape from the canonical vocabulary.

## Decision

Gradient stops expose only `g-<index>-color:<color>` and `g-<index>-at:<position>` for indexes `0` through `9`, including scoped forms such as `g-0-color/border:red-500`. The index is a separate dash-delimited segment. Combined stop tokens, compact indexes such as `g0-color:*`, and stop-level `none` forms are not part of the target contract. Endpoint positions default to `0%` and `100%`, so normal two-stop gradients may omit `g-0-at:0%` and `g-9-at:100%`.

## Consequences

- Stop color and position are independently readable, generated, validated, and merged.
- A non-default stop position uses a second token; default endpoint positions need no position token.
- Middle stops are present when an explicit field is authored and are omitted by leaving both fields unauthored.
- The runtime, tests, generated vocabulary, Storybook, docs, and published TeaCSS skill migrated together; the old syntax is removed.

## Alternatives considered

- Keep `g-0:<color>_<position>` for brevity: rejected because it hides two fields behind delimiter parsing.
- Keep `g0-color:*` and `g0-at:*`: rejected because separating the index with a dash makes the token structure clearer.
- Retain both spellings permanently: rejected because multiple public spellings reduce predictability.
