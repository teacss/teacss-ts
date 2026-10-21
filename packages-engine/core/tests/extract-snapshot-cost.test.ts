import { expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";

// The Vite plugin loads its entry through prepareConfig/commitConfig and then extracts each module.
// Counting ownKeys reads on one rule body shows how often extraction deep-compares the rules.
it("does not deep-compare a committed static configuration once per extracted module", async () => {
  let reads = 0;
  const body = new Proxy(
    { color: "red" },
    {
      ownKeys(target) {
        reads++;
        return Reflect.ownKeys(target);
      },
    },
  );
  const generator = await createGenerator();
  generator.commitConfig(await generator.prepareConfig({ rules: [["probe:red", body]] }));
  const before = reads;
  for (let index = 0; index < 300; index++) await generator.applyExtractors(`<div class="probe:red m-${index}"></div>`, `/src/module-${index}.html`);
  expect(reads - before).toBeLessThan(10);
  expect((await generator.generate("probe:red", { preflights: false, minify: true })).css).toBe(".probe\\:red{color:red;}");
});

it("still regenerates a setConfig getter change after modules were extracted", async () => {
  let color = "red";
  const generator = await createGenerator();
  await generator.setConfig({
    rules: [
      [
        "probe:tone",
        {
          get color() {
            return color;
          },
        },
      ],
    ],
  });
  expect((await generator.generate("probe:tone", { preflights: false, minify: true })).css).toBe(".probe\\:tone{color:red;}");
  for (let index = 0; index < 3; index++) await generator.applyExtractors(`<div class="probe:tone"></div>`, `/src/module-${index}.html`);
  color = "blue";
  expect((await generator.generate("probe:tone", { preflights: false, minify: true })).css).toBe(".probe\\:tone{color:blue;}");
});

it("still regenerates an in-place rule edit made after modules were extracted", async () => {
  const generator = await createGenerator();
  generator.commitConfig(await generator.prepareConfig({ rules: [["probe:a", { color: "red" }]] }));
  for (let index = 0; index < 3; index++) await generator.applyExtractors(`<div class="probe:b"></div>`, `/src/module-${index}.html`);
  generator.config.rules[0][0] = "probe:b";
  expect((await generator.generate("probe:b", { preflights: false, minify: true })).css).toBe(".probe\\:b{color:red;}");
});
