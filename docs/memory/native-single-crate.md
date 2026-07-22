# Keep the native prototype in one Rust crate

Status: accepted

## Context

The Rust extractor and source index have one consumer: the `@teacss/native`
napi-rs binding. The Rust crate is not published independently, and no second
host needs a reusable core boundary.

## Decision

Keep extraction, source indexing, and the Node binding in
`packages-engine/native`. Extract a separate core crate only when a second real
consumer requires it.

## Consequences

Cargo, tests, and native releases have one ownership boundary. The internal
extractor and index remain private modules, so the JavaScript API is unchanged.
