import { expect, it } from "bun:test";
import { createGenerator } from "../src/index";

it("keeps the previous layer readable until an asynchronous replacement completes", async () => {
  const generator = await createGenerator({
    rules: [
      ["base", { color: "red" }, { layer: "base" }],
      ["top", { color: "blue" }],
    ],
  });
  const result = await generator.generate(["base", "top"], { minify: true, preflights: false });
  const replacement = Promise.withResolvers<string>();
  let input = "";
  const pending = result.setLayer("utilities", (content) => {
    input = content;
    return replacement.promise;
  });
  const whilePending = result.css;
  replacement.resolve(".top{color:green;}");

  expect(await pending).toEqual(".top{color:green;}");
  expect(input).toEqual(".top{color:blue;}");
  expect(whilePending).toEqual(".base{color:red;}.top{color:blue;}");
  expect(result.getLayer("base")).toEqual(".base{color:red;}");
  expect(result.css).toEqual(".base{color:red;}.top{color:green;}");
});

it("keeps a layer intact after a rejected replacement and allows a later update", async () => {
  const generator = await createGenerator({ rules: [["test", { color: "red" }]] });
  const result = await generator.generate(["test"], { minify: true, preflights: false });
  const failure = new Error("layer rewrite failed");

  await expect(
    result.setLayer("utilities", async () => {
      throw failure;
    }),
  ).rejects.toThrow(failure);
  expect(result.css).toEqual(".test{color:red;}");
  expect(await result.setLayer("utilities", (content) => content.replace("red", "green"))).toEqual(".test{color:green;}");
  expect(result.css).toEqual(".test{color:green;}");
});
