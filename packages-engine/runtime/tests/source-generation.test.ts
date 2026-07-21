import { expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";
import { generateSources } from "../src/source-generation";

it("resolves asynchronous inline sources before generation", async () => {
  const generator = await createGenerator({ rules: [["source:matched", { color: "red" }]] });
  const result = await generateSources(generator, [], [Promise.resolve('<div class="source:matched"></div>')], { preflights: false });

  expect(result.css).toEqual("/* layer: utilities */\n.source\\:matched{color:red;}");
});
