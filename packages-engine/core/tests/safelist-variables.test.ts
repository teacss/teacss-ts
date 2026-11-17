import { expect, it } from "bun:test";
import { createGenerator, type PreflightContext } from "@teacss/core";

async function probe(safelist: string[]) {
  const seen: (readonly string[] | undefined)[] = [];
  const generator = await createGenerator({
    rules: [["m:2", { margin: "2px" }]],
    safelist,
    unmatched: "error",
    preflights: [
      {
        getCSS(context: PreflightContext) {
          seen.push(context.safelistVariables);
          return "";
        },
      },
    ],
  });
  return { generator, seen };
}

it("reads entries starting with -- as variable entries for preflights, not tokens", async () => {
  const { generator, seen } = await probe([" --color-red-500 ", "{--color-blue-*;m:2}", "--nope"]);
  const result = await generator.generate("", { minify: true });

  expect([...result.matched]).toEqual(["m:2"]);
  expect(seen).toEqual([["--color-red-500", "--color-blue-*", "--nope"]]);
});

it("gives preflights no variable entries when generate turns the safelist off", async () => {
  const { generator, seen } = await probe(["--color-red-500", "m:2"]);
  const result = await generator.generate("", { safelist: false });

  expect([...result.matched]).toEqual([]);
  expect(seen).toEqual([[]]);
});
