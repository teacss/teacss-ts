# Recipe Compound Style-Key Migration

TeaCSS 0.3.1 renames the multi-element recipe broadcast selector from
`compoundVariants[].parts` to `compoundVariants[].styleKeys`. TeaCSS 0.3.0
published the former field, so applications updating from that release must
change their recipe definitions.

This is a hard switch with no compatibility alias. Only the selector name
changes; its non-empty, dense, duplicate-free list of declared or inherited
style keys, primitive-string `className`, matching behavior, and declaration
order remain unchanged.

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
  styleKeys: ["title", "message"],
  className: "opacity:80",
}
```

## Reserved names

`styleKeys` is reserved as a variant name because it identifies broadcast
targets inside a compound. The former selector name `parts` is now available
as an ordinary variant name and may coexist with `styleKeys`:

```ts
const notice = recipe({
  styles: {
    frame: "",
    icon: "",
  },
  variants: {
    parts: {
      visible: {
        frame: "d:flex",
      },
    },
  },
  compoundVariants: [
    {
      parts: "visible",
      styleKeys: ["frame", "icon"],
      className: "opacity:80",
    },
  ],
});
```

The retired top-level recipe definition field `parts` remains invalid. It is
not renamed to `styleKeys`; use top-level `styles` to select single- or
multi-element recipe mode.

## Migration

1. Search application recipe source, tests, and fixtures for `parts:` keys.
2. Rename only broadcast selectors nested directly in `compoundVariants`
   entries to `styleKeys`.
3. Leave top-level `styles`, style names, and any new `parts` variant
   conditions unchanged.
4. Type-check and test every recipe consumer after updating TeaCSS packages.

For example:

```sh
rg -n "(^|[,{[:space:]])[\"']?parts[\"']?[[:space:]]*:" .
```

Review every match rather than applying an unrestricted text replacement.

## Verification

Confirm that:

- no live compound uses `parts` as its broadcast selector;
- declared and inherited style targets produce the same merged class strings
  in the same order;
- `parts` works when intentionally declared as a variant;
- `styleKeys` is rejected as a variant name; and
- invalid empty, duplicate, or unknown broadcast targets still fail at the
  corresponding `styleKeys` boundary.

## Rollback

Keep the TeaCSS package update and recipe-source migration in one reversible
change. To roll back, restore `styleKeys` selectors to `parts` and pin the
runtime package that owns the recipe definer, together with its aligned TeaCSS
packages, to 0.3.0. Restoring only the old field while keeping a release that
accepts only `styleKeys` leaves those recipe definitions invalid.
