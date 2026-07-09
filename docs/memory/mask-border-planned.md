# Mask Border Planned

Status: accepted

Date: 2026-07-10

## Decision

TeaCSS does not currently expose the standard `mask-border` shorthand or its `mode`, `outset`, `repeat`, `slice`, `source`, and `width` longhands. The custom `mask-border-gradient:*` family and `/mask-border` gradient component scope are also removed.

The W3C Coverage page marks all seven standard mask-border properties as Planned rather than Supported or Unsupported.

## Reason

Chromium does not support the standard `mask-border-*` properties, so these utilities cannot provide dependable cross-browser behavior. A standard-looking TeaCSS token should not imply support that the primary Storybook browser cannot demonstrate.

## Guidance

- Keep ordinary mask utilities such as `mask-image:`, `mask-mode:`, `mask-position:`, `mask-repeat:`, and `mask-size:`.
- Use `border-gradient:*` when the goal is a colored gradient border.
- Reconsider the mask-border family only after interoperable browser support improves.
