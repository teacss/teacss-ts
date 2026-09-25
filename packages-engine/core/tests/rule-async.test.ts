import { expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";

it("keeps primitive rule results off the thenable path", async () => {
  const generator = await createGenerator({ rules: [[/^probe:test$/, () => ".probe\\:test{color:red;}"]] });
  const previous = Object.getOwnPropertyDescriptor(String.prototype, "then");
  let css: string;
  try {
    Object.defineProperty(String.prototype, "then", {
      configurable: true,
      get() {
        throw new Error("primitive then must not be read");
      },
    });
    css = (await generator.generate(["probe:test"], { minify: true })).css;
  } finally {
    if (previous) Object.defineProperty(String.prototype, "then", previous);
    else Reflect.deleteProperty(String.prototype, "then");
  }
  expect(css).toEqual(".probe\\:test{color:red;}");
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
  const generator = await createGenerator({ rules: [[/^probe:test$/, () => result]] });

  expect((await generator.generate(["probe:test"], { minify: true })).css).toEqual(".probe\\:test{color:red;}");
  expect(reads).toEqual(1);
});

it("reads an asynchronous variant result's then accessor once", async () => {
  class VariantResult extends Promise<string> {}
  const result = new VariantResult((resolve) => resolve("probe:test"));
  let reads = 0;
  Object.defineProperty(result, "then", {
    get() {
      if (++reads > 1) throw new Error("then read twice");
      return Promise.prototype.then;
    },
  });
  const generator = await createGenerator({
    rules: [["probe:test", { color: "red" }]],
    variants: [(token) => (token === "variant:test" ? result : undefined)],
  });

  expect((await generator.generate(["variant:test"], { minify: true })).css).toEqual(".variant\\:test{color:red;}");
  expect(reads).toEqual(1);
});

it("rule-first", async () => {
  const order: number[] = [];
  const uno = await createGenerator({
    rules: [
      [
        /^rule:test$/,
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
  await uno.generate("rule:test");
  expect(order).toEqual([1, 2]);
});

it("preflight at the end", async () => {
  const order: number[] = [];
  const uno = await createGenerator({
    rules: [
      [
        /^rule:test$/,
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
  await uno.generate("rule:test");
  expect(order).toEqual([1, 2]);
});
