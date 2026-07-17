import { expect, it } from "bun:test";
import { createLazyDirectivesTransformer } from "./lazy-directives";

it("does not load the directives package for ordinary CSS", async () => {
  let loads = 0;
  const transformer = createLazyDirectivesTransformer(async () => {
    loads++;
    return { name: "test-directives", transform: () => undefined };
  });

  await transformer.transform?.({ original: ".card { color: red; }" } as never, "card.css", {} as never);

  expect(loads).toEqual(0);
  expect(transformer.idFilter?.("card.css")).toEqual(true);
  expect(transformer.idFilter?.("card.tsx")).toEqual(false);
});

it("loads once and delegates every directive-bearing CSS transform", async () => {
  let loads = 0;
  const transformed: string[] = [];
  const transformer = createLazyDirectivesTransformer(async () => {
    loads++;
    return {
      name: "test-directives",
      transform: (_code, id) => {
        transformed.push(id);
      },
    };
  });

  await transformer.transform?.({ original: ".card { @apply p:4; }" } as never, "apply.css", {} as never);
  await transformer.transform?.({ original: ".card { color: theme(colors.brand); }" } as never, "theme.css", {} as never);

  expect(loads).toEqual(1);
  expect(transformed).toEqual(["apply.css", "theme.css"]);
});
