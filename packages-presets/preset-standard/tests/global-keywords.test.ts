import { expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";
import { globalKeywords } from "@teacss/rule-helpers";
import { presetStandard } from "../src/index";
import { testerPromise } from "./testers";

it("keeps property values static and resolves CSS-wide keywords dynamically", async () => {
  const globalKeywordSuffix = new RegExp(`:(?:${globalKeywords.join("|")})$`);
  const staticGlobalKeywords = Object.keys((await testerPromise).generator.config.rulesStaticMap).filter((token) => globalKeywordSuffix.test(token));

  expect(staticGlobalKeywords).toEqual([]);
  expect(Object.hasOwn((await testerPromise).generator.config.rulesStaticMap, "box-decoration-break:slice")).toEqual(true);
  expect(Object.hasOwn((await testerPromise).generator.config.rulesStaticMap, "grid-auto-flow:row-dense")).toEqual(true);
  expect(Object.hasOwn((await testerPromise).generator.config.rulesStaticMap, "border-t-style:solid")).toEqual(true);
  expect(Object.hasOwn((await testerPromise).generator.config.rulesStaticMap, "flex:initial")).toEqual(false);
});

it("allows user dynamic rules to override preset CSS-wide keywords", async () => {
  const generator = await createGenerator({
    presets: [presetStandard({ compileClass: false })],
    rules: [[/^appearance:inherit$/, () => ({ appearance: "custom" })]],
  });
  const result = await generator.generate(new Set(["appearance:inherit"]), { minify: true, preflights: false });

  expect(result.css).toEqual(".appearance\\:inherit{appearance:custom;}");
});

it("does not treat a bare CSS-wide keyword as a utility", async () => {
  await (await testerPromise).assertRule("inherit", "");
  await (await testerPromise).assertRule("unset", "");
});
