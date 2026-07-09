# Gradient stops use explicit fields

Status: accepted; implementation pending

## Context

The implemented `g-<index>:<color>_<position>` shorthand combines two independently meaningful fields and uses a different index shape from the desired canonical vocabulary.

## Decision

Gradient stops will expose only `g<index>-color:<color>` and `g<index>-at:<position>` for indexes `0` through `9`, including scoped forms such as `g0-color/border:red-500`. Combined stop tokens, dash-separated indexes, and stop-level `none` forms are not part of the target contract.

## Consequences

- Stop color and position are independently readable, generated, validated, and merged.
- A fully specified stop uses two tokens instead of one.
- Middle stops are present when an explicit field is authored and are omitted by leaving both fields unauthored.
- The runtime, tests, generated vocabulary, Storybook, docs, and published TeaCSS skill must migrate together before the old syntax is removed.

## Alternatives considered

- Keep `g-0:<color>_<position>` for brevity: rejected because it hides two fields behind delimiter parsing.
- Keep `g-0-color:*` and `g-0-at:*`: rejected because `g0-color:*` is more compact while preserving an explicit field name.
- Retain both spellings permanently: rejected because multiple public spellings reduce predictability.
