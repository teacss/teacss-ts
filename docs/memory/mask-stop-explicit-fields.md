# Mask stops use fixed indexes and explicit fields

Status: accepted and implemented through expand/migrate; legacy alias contract is pending.

## Decision

Directional edge masks use `mask-<t|r|b|l|x|y>-<0|1>-<color|position>:<value>`. Stop `0` is the first endpoint and stop `1` is the last endpoint. No edge stop `2+`, angle field, or logical-direction alias is provided.

Typed masks use fixed `0 / 1 / 2` stops. Linear and radial expose `color` / `position`; conic exposes `color` / `angle`. Stop `0` is the first endpoint, stop `1` is the optional middle, and stop `2` is the last endpoint. A normal two-stop typed mask therefore uses `0 / 2`; stop `1` activates when either of its fields is authored. Stop `3+` and `none` are not provided.

```txt
mask-linear-0-color:black mask-linear-2-color:transparent
mask-radial-1-color:black mask-radial-1-position:50%
mask-conic-1-color:black mask-conic-1-angle:180deg
mask-t-0-color:black mask-t-0-position:20% mask-t-1-color:transparent mask-t-1-position:80%
```

Fields own separate value domains and merge identities. `$var` and arbitrary values no longer require color/location inference in canonical tokens. Conic stop variables use `<angle-percentage>` registration; their existing internal names, defaults, gradient assembly, layer order, and composite behavior remain unchanged.

## Migration state

The former `from / via / to` tokens remain temporary hidden compatibility aliases and share canonical merge identities. Autocomplete, Storybook, generated vocabulary, documentation, and the published TeaCSS skill expose only indexed explicit fields. Removing the aliases is a separate contract step that requires explicit approval and zero-use evidence.
