# Standard Preset

Use this reference when selecting utilities, translating Tailwind classes, or
changing `@teacss/preset-standard` vocabulary.

## Vocabulary Principle

TeaCSS prefers explicit one-prefix-to-one-property mappings. If brevity makes
the emitted CSS harder to predict, choose the clearer spelling.

Examples:

```txt
bg-color:red-500       background-color
text-color:slate-950   color
font-weight:bold       font-weight
grid-columns:3         grid-template-columns
position-area:top      position-area
```

Do not add shorthand utilities that require context-dependent guessing.

## Exact Sources

- `docs/knowledge/vocabulary.md`: human-readable standard preset reference.
- `stories/_vocab/tables.generated.json`: generated Storybook vocabulary data.
- `packages-presets/preset-standard/src/rules/`: source rules by CSS module.
- `packages-presets/preset-standard/src/**/*.test.ts`: expected emitted CSS.
- `docs/knowledge/tailwind-to-teacss.md`: Tailwind v4 mapping guide.

Read `docs/knowledge/vocabulary.md` before changing preset rules.

## Major Utility Families

| Family | Examples |
| --- | --- |
| variable | `$gap:1rem`, `$brand:#7c3aed`, `$x:$y|1rem` |
| spacing | `p:4`, `px:4`, `pt:1x`, `m:auto`, `m:-4`, `space-x:4` |
| sizing | `w:4`, `w:1/2`, `h:screen`, `square:4`, `inline-size:full` |
| positioning | `display:flex`, `hidden`, `box-sizing:border`, `float:left`, `z:10`, `top:4` |
| flexbox/grid | `flex-row`, `flex:1`, `gap:4`, `grid-columns:3`, `grid-area:[a]` |
| alignments | `justify-content:center`, `align-items:center`, `place-self:end` |
| typography/fonts/text | `text:sm`, `font-weight:bold`, `text-color:red-800`, `underline`, `truncate` |
| backgrounds/borders | `bg-color:red-500`, `bg-image:[url(/x.png)]`, `rounded:2x`, `border-color:red-500` |
| shadows/filters/transforms | `box-shadow:md`, `blur:sm`, `scale:110`, `rotate:-12` |
| transitions/animations | `transition:colors`, `duration:200`, `animation:spin` |
| scrolling/tables/interactivity/svg/a11y | `scrollbar-width:thin`, `border-collapse`, `cursor:pointer`, `fill-color:red-500`, `sr-only` |

## Colors

- Palette colors use `name-step`, with steps `100`, `150`, `200`, `300`,
  `400`, `500`, `600`, `700`, `800`, `850`, `900`, `950`.
- Raw CSS colors pass through when accepted by the rule:
  `text-color:red`, `text-color:transparent`, `text-color:#fff`.
- `current` maps to `currentColor`.
- `/NN` applies opacity through color mixing.

```txt
bg-color:red-500
text-color:slate-950
border-color:blue-600/50
text-color:$ink|black
```

## Spacing And Sizing

Spacing and many size rules consume the spacing scale:

```txt
p:4 px:4 py:2 pt:1 pb:1
m:4 mx:auto mt:-2 mis:4
w:4 w:1/2 w:full h:screen square:4
```

Named spacing keys such as `1x` through `9x` and container keys such as `1c`
through `9c` are preset vocabulary. Check generated vocabulary before assuming a
key exists for a rule.

## Bare Keywords

Some static utilities are bare keywords:

```txt
flex block grid hidden border-box content-box visible invisible truncate sr-only
```

Bare values should be reserved for highly predictable CSS keyword utilities.
When a value could target multiple properties, use the explicit property prefix.

## Tailwind Translation Pattern

Use these mental conversions:

```txt
p-4                 -> p:4
-mt-2               -> mt:-2
bg-red-500          -> bg-color:red-500
text-slate-950      -> text-color:slate-950
hover:bg-red-600    -> bg-color:red-600@hover
md:p-4              -> p:4@md
w-[50%]             -> w:[50%]
size-4              -> square:4
```

Never copy Tailwind syntax directly into TeaCSS.

## When Changing Vocabulary

1. Locate the CSS module in `packages-presets/preset-standard/src/rules/`.
2. Add or update focused rule tests with exact CSS output.
3. Update merge metadata if the utility participates in class conflicts.
4. Update `docs/knowledge/vocabulary.md` for public behavior.
5. Update Storybook demos when the examples are user-facing.
6. Run `bun run gen:vocab` when generated vocabulary changes, then verify with
   `bun test stories/_vocab` or `bun run test`.
