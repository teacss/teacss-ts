# Composite Family Merge Alignment

`cn()` now removes an ordinary whole-surface token from all four composite
families when an important component shares its condition sequence. Previously
only `scrollbar-color` did this; `filter`, `backdrop-filter`, and `box-shadow`
kept the token.

## Why

Each of these families lets a component write one native property on its own:

| family | components | whole surface |
| --- | --- | --- |
| filter | `blur:`, `brightness:`, … | `filter:` |
| backdrop-filter | `backdrop-blur:`, … | `backdrop-filter:` |
| shadow | `shadow:`, `inset-shadow:`, … | `box-shadow:` |
| scrollbar | `scrollbar-thumb:`, `scrollbar-track:` | `scrollbar-color:` |

An important component emits that property with `!important`, so an ordinary
whole-surface token on the same element in the same condition group is inert —
the browser applies the important declaration regardless of source order. Three
of the four families kept emitting the dead class anyway, and nothing recorded
why scrollbar differed.

## What changed

```ts
cn("blur:2!", "filter:none");                  // was "blur:2! filter:none",  now "blur:2!"
cn("filter:none", "blur:2!");                  // was "filter:none blur:2!",  now "blur:2!"
cn("backdrop-blur:1!", "backdrop-filter:none") // now "backdrop-blur:1!"
cn("shadow:1x!", "box-shadow:inherit");        // now "shadow:1x!"
```

Unchanged, and covered by tests:

```ts
// No important component — ordinary conflict resolution still applies.
cn("blur:2", "filter:none");                   // "filter:none"
// Different condition sequences never conflict.
cn("blur:2!@hover", "filter:none");            // "blur:2!@hover filter:none"
```

Rendered CSS is identical either way; the change removes a class that could
never take effect. Enumerating the four families across both orders, both
importance markings, and conditioned/unconditioned forms — 128 combinations —
exactly 12 change, all of them the newly-dropped whole-surface token.

## Migrating

Nothing to do for styling. Code asserting on the exact string `cn()` returns
needs updating if it pairs an important component with an ordinary
whole-surface token in the same condition group; the whole-surface token is no
longer in the output.
