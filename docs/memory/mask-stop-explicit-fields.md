# Mask stops use fixed indexes and typed setup uses explicit components

Status: accepted and implemented. Typed stop aliases are removed; edge stop aliases remain hidden compatibility entries.

## Decision

Directional edge masks use `mask-<t|r|b|l|x|y>-<1|9>-<color|position>:<value>`. Stop `1` is the first endpoint and stop `9` is the last endpoint. No edge middle stop, angle field, or logical-direction alias is provided.

Typed masks use fixed `1 / 5 / 9` stops. Linear and radial expose `color` / `position`; conic exposes `color` / `angle`. Stop `1` is the first endpoint, stop `5` is the optional middle, and stop `9` is the last endpoint. A normal two-stop typed mask therefore uses `1 / 9`; stop `5` activates when either of its fields is authored. Other indexes and `none` are not provided.

```txt
mask-linear-1-color:black mask-linear-9-color:transparent
mask-radial-5-color:black mask-radial-5-position:50%
mask-conic-5-color:black mask-conic-5-angle:180deg
mask-t-1-color:black mask-t-1-position:20% mask-t-9-color:transparent mask-t-9-position:80%
```

Fields own separate value domains and merge identities. `$var` and arbitrary values no longer require color/location inference in canonical tokens. Internal stop custom properties use the same numeric indexes as canonical tokens instead of `from / via / to`; typed masks use `1 / 5 / 9`, while physical edges use `1 / 9`. Conic stop variables use the universal `*` registration because the Properties and Values API has no browser-valid `<angle-percentage>` syntax; the public field domain remains `<angle-percentage>`, including mixed `calc()` values. Defaults, gradient assembly, layer order, and composite behavior remain unchanged.

## Activation contract

Bare `mask-linear`, `mask-radial`, and `mask-conic` remain default activators. Explicit setup components are `mask-linear-to:<direction|angle|arbitrary|$var>`, `mask-radial-shape:<shape-size-fragment>`, and `mask-conic-from:<angle|arbitrary|$var>`. These components activate their typed slot with the default `1 / 9` stops. Radial shape owns the complete shape/size fragment; there is no separate `mask-radial-size:`.

`mask-radial-at:<position>` and `mask-conic-at:<position>` configure structured assembly but do not activate a slot by themselves. Indexed stop fields still activate their family.

Complete single-slot custom arguments use only non-empty bracket forms. The outer function is supplied by TeaCSS:

```txt
mask-linear:[45deg,black,transparent]
mask-radial:[circle_at_center,black_0%,transparent_100%]
mask-conic:[from_45deg_at_center,black_0deg,transparent_1turn]
```

Plain `mask-linear:45deg`, `mask-radial:circle`, `mask-conic:45deg`, empty brackets, and `$args` forms are not supported.

## Ownership and migration state

Structured setup/stops and bracket custom arguments are mutually exclusive sources within the same typed family; important wins, otherwise later wins. Different typed families coexist in the fixed `linear → radial → conic` order. Edge masks share the linear source, so a linear bracket source and an edge source conflict by the same rule. `at` components do not own a source.

Former typed `from / via / to` stop aliases are removed. `mask-linear-to:` now means linear direction/angle setup, and `mask-conic-from:` now means conic start-angle setup. Migrate typed stops to indexed explicit fields. Edge `from / to` aliases still map to `1 / 9` as hidden compatibility entries; only their removal remains behind a separate approval gate. Public docs, autocomplete, Storybook, and generated vocabulary expose canonical fields rather than edge aliases.
