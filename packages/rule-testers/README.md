# @teacss/rule-testers

Rule testing utilities for TeaCSS.

```ts
import { createTester } from "@teacss/rule-testers";
import { presetStandard } from "@teacss/preset-standard";

const presetTester = await createTester(presetStandard, {
  generate: { minify: true },
});

await presetTester.assertMatched("sr:only", ["sr:only"]);

const tester = await createTester(
  {
    rules: [["sr:only", { position: "absolute" }]],
  },
  {
    generate: { minify: true },
  },
);

await tester.assertRule("sr:only", ".sr\\:only{position:absolute;}");

await tester.assertShortcut("shortcut-name", ".shortcut-name{color:red;}");
await tester.assertRecipe("recipe-name", '[data-recipe="recipe-name"]{color:red;}');

await tester.assertPreflights("", ":where(:root){--ts-color:red;}", {
  generate: { preflights: true },
});
```

Core layer helpers are available for `imports`, `properties`, `preflights`, `shortcuts`, `recipes`, `dynamic`, and `default`, with matching `assertImports`, `assertProperties`, `assertPreflights`, `assertShortcuts`, `assertRecipes`, `assertDynamic`, and `assertDefault` methods.
