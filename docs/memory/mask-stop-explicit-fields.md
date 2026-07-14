# Mask edge stops use fixed indexes

Status: accepted and implemented.

Directional edge masks use `mask-<t|r|b|l|x|y>-<1|9>-<color|position>:<value>`. Stop `1` is the first endpoint and stop `9` is the last endpoint. No edge middle stop, angle field, or logical-direction alias is provided.

The rules, tests, generated vocabulary, and Storybook page belong to the gradients group. Standard CSS mask properties such as `mask-image:*` remain in the masking group.

```txt
mask-t-1-color:black mask-t-1-position:20% mask-t-9-color:transparent mask-t-9-position:80%
mask-x-1-color:black mask-x-9-color:transparent
```

Each explicit edge field activates the affected physical gradient. `x` mirrors the field to left and right; `y` mirrors it to top and bottom. The fixed source order is left → right → bottom → top and the layers intersect.

Internal edge variables use the same compact physical codes as the utilities: `--T-mask-l/r/b/t` for layers and `--T-mask-<l|r|b|t>-<1|9>-<color|position>` for their stop fields.

The former edge `from / to` aliases are removed without hidden compatibility entries. Public rules, merge metadata, autocomplete, Storybook, and generated vocabulary expose only the indexed fields.

The former typed mask gradient families are removed. Use generated family tokens for structured gradients or `mask-image:[…]` for a complete custom mask image.
