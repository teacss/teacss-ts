# Recipe Class-Field Migration

TeaCSS 0.3.1 makes two coordinated recipe field changes:

- top-level `styles` becomes top-level `className`; and
- multi-element `compoundVariants[].parts` becomes
  `compoundVariants[].classKeys`.

TeaCSS 0.3.0 published `styles` and `parts`, so applications updating from that
release must migrate both fields. This is a hard switch with no compatibility
aliases.

## Top-level base classes

The top-level `className` value selects the recipe mode and supplies its base
classes.

For a single-element recipe, use a primitive string:

```ts
// TeaCSS 0.3.0
const badge = recipe({
  styles: "d:inline-flex p:2",
});

// TeaCSS 0.3.1
const badge = recipe({
  className: "d:inline-flex p:2",
});
```

For a multi-element recipe, use a non-empty named-class map:

```ts
// TeaCSS 0.3.0
const notice = recipe({
  styles: {
    frame: "d:grid gap:2x",
    icon: "w:4x h:4x",
  },
});

// TeaCSS 0.3.1
const notice = recipe({
  className: {
    frame: "d:grid gap:2x",
    icon: "w:4x h:4x",
  },
});
```

Every object key is an ordinary named class and becomes a resolver in the
recipe result. `root` is not required or special. An object with one key still
selects multi-element mode.

## Compound broadcasts

A multi-element compound may target classes with a non-empty `className` map,
or broadcast one primitive-string `className` through a non-empty `classKeys`
array.

```ts
// TeaCSS 0.3.0
{
  tone: "accent",
  parts: ["title", "message"],
  className: "opacity:80",
}

// TeaCSS 0.3.1
{
  tone: "accent",
  classKeys: ["title", "message"],
  className: "opacity:80",
}
```

`classKeys` may contain declared or inherited class names and must be dense,
unique, and free of unknown names. The targeted-map and broadcast forms remain
mutually exclusive, and matching compounds continue to contribute in
declaration order.

## `className` boundaries

The same field spelling has a predictable meaning at each structural boundary:

- `definition.className` supplies base classes and selects string or
  named-class-map mode;
- `compoundVariants[].className` supplies the output of a matching compound;
- caller `className` appends to a single-element recipe call or to one named
  resolver; and
- a multi-element recipe call itself accepts shared variant selections only.

In a single-element recipe, compound `className` is a primitive string. In a
multi-element recipe, it is either a non-empty named-class target map or a
primitive string paired with `classKeys`.

## Reserved names

`class`, `className`, and `classKeys` are reserved variant names. `parts`,
`styles`, and `styleKeys` are available as ordinary variant names when they are
declared under `variants`.

Named class keys have their own reserved set: `class`, `className`, `then`,
`toJSON`, `toString`, and `valueOf`.

## Migration

1. Search recipe definitions, tests, and fixtures for `styles:` and `parts:`.
2. Rename only the top-level recipe definition field `styles` to `className`.
3. Rename only broadcast selectors nested directly in `compoundVariants`
   entries from `parts` to `classKeys`.
4. Leave compound output `className`, caller `className`, named class keys, and
   intentionally declared `styles`, `styleKeys`, or `parts` variants unchanged.
5. Type-check and test every recipe consumer after updating the aligned TeaCSS
   packages.

For example:

```sh
rg -n "\\b(styles|parts)\\s*:" .
```

Review every match rather than applying an unrestricted text replacement.

## Verification

Confirm that:

- every root definition without `extend` has its own `className`;
- string and named-class-map definitions retain their previous output mode;
- no live compound uses `parts` as its broadcast selector;
- declared and inherited `classKeys` targets produce the same merged class
  strings in the same order;
- `classKeys` is rejected as a variant name;
- `styles` and `styleKeys` work when intentionally declared as variants; and
- invalid empty, duplicate, or unknown broadcast targets still fail at the
  corresponding `classKeys` boundary.

## Rollback

Keep the TeaCSS package update and recipe-source migration in one reversible
change. To roll back, restore top-level `className` fields to `styles`, restore
compound `classKeys` selectors to `parts`, and pin the runtime package that
owns the recipe reciper together with its aligned TeaCSS packages to 0.3.0.
Restoring only one field or downgrading only part of the package set leaves the
recipe contract inconsistent.
