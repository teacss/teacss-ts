import { expect, it } from "bun:test";
import { createGenerator, type ExtendedTokenInfo, type GenerateOptions, type TeacssGenerator } from "@teacss/core";

async function assertGenerationReturnTypes(generator: TeacssGenerator, flag: boolean, optionalOptions?: GenerateOptions<true>) {
  const normal: Set<string> = (await generator.generate("a")).matched;
  const disabled: Set<string> = (await generator.generate("a", { extendedInfo: false })).matched;
  const detailed: Map<string, ExtendedTokenInfo> = (await generator.generate("a", { extendedInfo: true })).matched;
  const dynamic = await generator.generate("a", { extendedInfo: flag });
  const optional = await generator.generate("a", optionalOptions);
  // @ts-expect-error A runtime boolean does not guarantee extended information.
  const dynamicMap: Map<string, ExtendedTokenInfo> = dynamic.matched;
  // @ts-expect-error Optional options may omit extendedInfo or the options object itself.
  const optionalMap: Map<string, ExtendedTokenInfo> = optional.matched;
  void [normal, disabled, detailed, dynamicMap, optionalMap];
}
void assertGenerationReturnTypes;

it("accepts runtime boolean flags without promising extended information when disabled", async () => {
  const generator = await createGenerator({ rules: [["a:test", { color: "red" }]] });
  const generate = (extendedInfo: boolean) => generator.generate("a:test a:test", { extendedInfo });

  const normal = await generate(false);
  const detailed = await generate(true);
  const options: GenerateOptions<true> = {};
  const omitted = await generator.generate("a:test", options);

  expect(normal.matched instanceof Set).toEqual(true);
  expect(detailed.matched instanceof Map).toEqual(true);
  expect(detailed.matched instanceof Map ? detailed.matched.get("a:test")?.count : undefined).toEqual(2);
  expect(omitted.matched instanceof Set).toEqual(true);
});

it("extended-info", async () => {
  const uno = await createGenerator({
    rules: [
      ["a:test", { name: "bar1" }, { layer: "a" }],
      ["b:test", { name: "bar2" }, { layer: "b" }],
      [/^c(\d+):test$/, ([, d]) => ({ name: d }), { layer: "c" }],
      [/^d(\d+):test$/, ([, d]) => `/* RAW ${d} */`, { layer: "d" }],
    ],
    envMode: "dev",
  });
  const { matched: notExtended } = await uno.generate("a:test b:test b:test c1:test", { preflights: false });
  const { matched: extended } = await uno.generate("a:test b:test b:test c1:test", { preflights: false, extendedInfo: true });

  expect(notExtended).toBeInstanceOf(Set);
  expect(extended).toBeInstanceOf(Map);

  expect(extended.get("a:test")?.count).toBe(1);
  expect(extended.get("b:test")?.count).toBe(2);

  // clean up `context` to make clear snapshot
  Array.from(extended.values()).forEach((i) => {
    i.data.forEach((j) => {
      if (j[5]) {
        // @ts-expect-error removing no-required
        delete j[5]?.generator;
        // @ts-expect-error removing no-required
        delete j[5]?.constructCSS;
      }
    });
  });
  expect(extended).toMatchSnapshot();
});
