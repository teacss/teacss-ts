# Mask stops use fixed indexes; typed mask setup is bare-only

Status: accepted and implemented; value-bearing typed setup shorthands are removed, while the legacy stop alias contract remains pending.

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

The typed gradient setup tokens are only the bare `mask-linear`, `mask-radial`, and `mask-conic` activators. `mask-radial-at:<position>`, `mask-conic-at:<position>`, and the indexed stop fields remain supported.

`mask-linear:<angle>`, `mask-radial:<shape|size>`, and `mask-conic:<angle>` are removed. A value-bearing setup token did not name the direction, shape, size, or start-angle field it changed, so it was not predictable from the token alone. No replacement alias was introduced.

## Migration state

The former `from / via / to` tokens remain temporary hidden compatibility aliases and share canonical merge identities: typed `from / via / to` map to `1 / 5 / 9`, while edge `from / to` map to `1 / 9`. Autocomplete, Storybook, generated vocabulary, documentation, and the published TeaCSS skill expose only indexed explicit fields. Removing the aliases is a separate contract step that requires explicit approval and zero-use evidence.
