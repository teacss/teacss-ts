# Recipe Class-Field Migration

TeaCSS 0.3.1 makes two hard field renames:

- top-level `styles` becomes `className`;
- multi-element `compoundVariants[].parts` becomes `classKeys`.

## Base classes

`className` supplies base classes and selects recipe mode:

```ts
// Single element
const badge = recipe({
  className: "d:inline-flex p:2",
});

// Multiple named elements
const notice = recipe({
  className: {
    frame: "d:grid gap:2x",
    icon: "w:4x h:4x",
  },
});
```

A string selects single-element mode. A non-empty map, even with one key,
selects multi-element mode. `root` has no special meaning.

## Compound broadcasts

A multi-element compound either targets a `className` map or broadcasts one
string through `classKeys`:

```ts
{
  tone: "accent",
  classKeys: ["title", "message"],
  className: "opacity:80",
}
```

`classKeys` must be non-empty, dense, unique, and contain only declared or
inherited names. Map targeting and broadcast targeting are mutually exclusive.

The `className` field means:

- recipe definition: base classes and mode;
- compound: output for a matching compound;
- recipe call or named resolver: caller classes.

A multi-element recipe call accepts shared variants; caller classes belong on
a named resolver.

## Reserved names

`class`, `className`, and `classKeys` cannot be variant names.
`styles`, `styleKeys`, and `parts` remain valid when explicitly declared
as variants.

Named class keys cannot be `class`, `className`, `then`, `toJSON`,
`toString`, or `valueOf`.

## Migrate

1. Search recipe definitions, tests, and fixtures:
   ```sh
   rg -n "\\b(styles|parts)\\s*:" .
   ```
2. Rename only a definition's top-level `styles` to `className`.
3. Rename only compound broadcast selectors from `parts` to `classKeys`.
4. Leave output and caller `className`, named keys, and intentionally declared
   `styles`, `styleKeys`, or `parts` variants unchanged.
5. Type-check and test every recipe consumer.

Verify that output mode and class order remain unchanged, no live compound uses
`parts`, inherited targets still work, and invalid targets still fail at the
`classKeys` boundary.

Keep the package update and both renames in one reversible change. Rolling back
requires restoring both field names and the aligned 0.3.0 package set.
