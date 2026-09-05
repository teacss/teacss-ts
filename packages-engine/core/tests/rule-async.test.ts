import { expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";

it("keeps primitive rule results off the thenable path", async () => {
  const generator = await createGenerator({ rules: [[/^probe$/, () => ".probe{color:red;}"]] });
  const previous = Object.getOwnPropertyDescriptor(String.prototype, "then");
  let css: string;
  try {
    Object.defineProperty(String.prototype, "then", {
      configurable: true,
      get() {
        throw new Error("primitive then must not be read");
      },
    });
    css = (await generator.generate(["probe"], { minify: true })).css;
  } finally {
    if (previous) Object.defineProperty(String.prototype, "then", previous);
    else Reflect.deleteProperty(String.prototype, "then");
  }
  expect(css).toEqual(".probe{color:red;}");
});

it("reads an asynchronous rule result's then accessor once", async () => {
  class RuleResult extends Promise<{ color: string }> {}
  const result = new RuleResult((resolve) => resolve({ color: "red" }));
  let reads = 0;
  Object.defineProperty(result, "then", {
    get() {
      if (++reads > 1) throw new Error("then read twice");
      return Promise.prototype.then;
    },
  });
  const generator = await createGenerator({ rules: [[/^probe$/, () => result]] });

  expect((await generator.generate(["probe"], { minify: true })).css).toEqual(".probe{color:red;}");
  expect(reads).toEqual(1);
});

it("reads an asynchronous variant result's then accessor once", async () => {
  class VariantResult extends Promise<string> {}
  const result = new VariantResult((resolve) => resolve("probe"));
  let reads = 0;
  Object.defineProperty(result, "then", {
    get() {
      if (++reads > 1) throw new Error("then read twice");
      return Promise.prototype.then;
    },
  });
  const generator = await createGenerator({
    rules: [["probe", { color: "red" }]],
    variants: [(token) => (token === "variant" ? result : undefined)],
  });

  expect((await generator.generate(["variant"], { minify: true })).css).toEqual(".variant{color:red;}");
  expect(reads).toEqual(1);
});

it("rule-first", async () => {
  const order: number[] = [];
  const uno = await createGenerator({
    rules: [
      [
        /^rule$/,
        () =>
          new Promise((resolve) =>
            setTimeout(() => {
              order.push(1);
              resolve("/* rule */");
            }, 10),
          ),
      ],
    ],
    preflights: [
      {
        getCSS: () =>
          new Promise((resolve) =>
            setTimeout(() => {
              order.push(2);
              resolve("/* preflight */");
            }, 20),
          ),
      },
    ],
  });
  await uno.generate("rule");
  expect(order).toEqual([1, 2]);
});

it("preflight at the end", async () => {
  const order: number[] = [];
  const uno = await createGenerator({
    rules: [
      [
        /^rule$/,
        () =>
          new Promise((resolve) =>
            setTimeout(() => {
              order.push(1);
              resolve("/* rule */");
            }, 20),
          ),
      ],
    ],
    preflights: [
      {
        getCSS: () =>
          new Promise((resolve) => {
            order.push(2);
            resolve("/* preflight */");
          }),
      },
    ],
  });
  await uno.generate("rule");
  expect(order).toEqual([1, 2]);
});
