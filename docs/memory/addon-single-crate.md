# Keep the addon in one Rust crate

Status: accepted

## Context

The Rust extractor and source index have one consumer: the `@teacss/addon`
napi-rs binding. The Rust crate is not published independently, and no second
host needs a reusable core boundary.

## Decision

Keep extraction, source indexing, and the Node binding in
`packages-engine/addon`. Extract a separate core crate only when a second real
consumer requires it.

## Consequences

Cargo, tests, and addon releases have one ownership boundary. The internal
extractor and index remain private modules, so the JavaScript API is unchanged.
