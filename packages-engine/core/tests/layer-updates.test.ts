import { expect, it } from "bun:test";
import { createGenerator } from "../src/index";

it("keeps the previous layer readable until an asynchronous replacement completes", async () => {
  const generator = await createGenerator({
    rules: [
      ["base:test", { color: "red" }, { layer: "base" }],
      ["top:test", { color: "blue" }],
    ],
  });
  const result = await generator.generate(["base:test", "top:test"], { minify: true, preflights: false });
  const replacement = Promise.withResolvers<string>();
  let input = "";
  const pending = result.setLayer("utilities", (content) => {
    input = content;
    return replacement.promise;
  });
  const whilePending = result.css;
  replacement.resolve(".top\\:test{color:green;}");

  expect(await pending).toEqual(".top\\:test{color:green;}");
  expect(input).toEqual(".top\\:test{color:blue;}");
  expect(whilePending).toEqual(".base\\:test{color:red;}.top\\:test{color:blue;}");
  expect(result.getLayer("base")).toEqual(".base\\:test{color:red;}");
  expect(result.css).toEqual(".base\\:test{color:red;}.top\\:test{color:green;}");
});

it("keeps a layer intact after a rejected replacement and allows a later update", async () => {
  const generator = await createGenerator({ rules: [["test:test", { color: "red" }]] });
  const result = await generator.generate(["test:test"], { minify: true, preflights: false });
  const failure = new Error("layer rewrite failed");

  await expect(
    result.setLayer("utilities", async () => {
      throw failure;
    }),
  ).rejects.toThrow(failure);
  expect(result.css).toEqual(".test\\:test{color:red;}");
  expect(await result.setLayer("utilities", (content) => content.replace("red", "green"))).toEqual(".test\\:test{color:green;}");
  expect(result.css).toEqual(".test\\:test{color:green;}");
});
