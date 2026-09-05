import { expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";

it("matches static rule names that overlap Object prototype keys", async () => {
  const uno = await createGenerator({
    rules: [
      ["toString", { color: "red" }],
      ["constructor", { color: "blue" }],
      ["__proto__", { color: "green" }],
    ],
  });

  expect((await uno.generate(new Set(["toString"]), { preflights: false })).css).toContain(".toString{color:red;}");
  expect((await uno.generate(new Set(["constructor"]), { preflights: false })).css).toContain(".constructor{color:blue;}");
  expect((await uno.generate(new Set(["__proto__"]), { preflights: false })).css).toContain(".__proto__{color:green;}");
  expect((await uno.generate(new Set(["0"]), { preflights: false })).css).toEqual("");
});

it("keeps static and dynamic rule priority in declaration order", async () => {
  const dynamicLater = await createGenerator({
    rules: [
      ["foo", { color: "red" }],
      [/^foo$/, () => ({ color: "blue" })],
    ],
  });
  const staticLater = await createGenerator({
    rules: [
      [/^foo$/, () => ({ color: "blue" })],
      ["foo", { color: "red" }],
    ],
  });
  const emptyDynamicFallsBack = await createGenerator({
    rules: [
      ["foo", { color: "red" }],
      [/^foo$/, () => undefined],
    ],
  });

  expect((await dynamicLater.generate(["foo"], { minify: true, preflights: false })).css).toEqual(".foo{color:blue;}");
  expect((await staticLater.generate(["foo"], { minify: true, preflights: false })).css).toEqual(".foo{color:red;}");
  expect((await emptyDynamicFallsBack.generate(["foo"], { minify: true, preflights: false })).css).toEqual(".foo{color:red;}");
});

it("tries every overlapping rule prefix until one matches", async () => {
  const generator = await createGenerator({
    rules: [[/^foo$/, () => ({ color: "red" }), { prefix: ["x", "xy"] }]],
  });

  const result = await generator.generate(["xyfoo"], { minify: true, preflights: false });

  expect(result.css).toEqual(".xyfoo{color:red;}");
});

it("does not inherit rule metadata from Array.prototype", async () => {
  const previous = Object.getOwnPropertyDescriptor(Array.prototype, "2");
  let css = "";

  try {
    Object.defineProperty(Array.prototype, "2", {
      configurable: true,
      value: { prefix: "evil-" },
      writable: true,
    });
    const generator = await createGenerator({
      rules: [["safe", { color: "red" }]],
    });
    css = (await generator.generate(["safe", "evil-safe"], { minify: true, preflights: false })).css;
  } finally {
    if (previous) Object.defineProperty(Array.prototype, "2", previous);
    else delete (Array.prototype as unknown as Record<number, unknown>)[2];
  }

  expect(css).toEqual(".safe{color:red;}");
});

it("rule-generator", async () => {
  const uno = await createGenerator({
    rules: [
      [
        /^rule$/,
        function* () {
          yield {
            color: "red",
          };
          yield {
            "font-size": "12px",
          };
        },
      ],
    ],
  });
  expect((await uno.generate("rule")).css).toMatchInlineSnapshot(`
      "/* layer: utilities */
      .rule{color:red;}
      .rule{font-size:12px;}"
    `);
});

it("rule-generator async", async () => {
  const uno = await createGenerator({
    rules: [
      [
        /^rule$/,
        async function* () {
          yield {
            color: "red",
          };
          await new Promise((resolve) => setTimeout(resolve, 2));
          yield {
            "font-size": "12px",
          };
          yield {
            "font-weight": "bold",
          };
        },
      ],
    ],
  });
  expect((await uno.generate("rule")).css).toMatchInlineSnapshot(`
      "/* layer: utilities */
      .rule{color:red;}
      .rule{font-size:12px;}
      .rule{font-weight:bold;}"
    `);
});

it("prefers an async rule iterator without reading its sync iterator", async () => {
  const generator = await createGenerator({
    rules: [
      [
        /^rule$/,
        () => {
          const values = (async function* () {
            yield { color: "red" };
          })();
          Object.defineProperty(values, Symbol.iterator, {
            get() {
              throw new Error("sync iterator must not be read");
            },
          });
          return values;
        },
      ],
    ],
  });

  expect((await generator.generate(["rule"], { minify: true, preflights: false })).css).toEqual(".rule{color:red;}");
});

it("captures a sync rule iterator next method once", async () => {
  let reads = 0;
  const generator = await createGenerator({
    rules: [
      [
        /^rule$/,
        () => {
          const values = (function* () {
            yield { color: "red" };
          })();
          const next = values.next;
          Object.defineProperty(values, "next", {
            get() {
              if (++reads > 1) throw new Error("next was read twice");
              return next;
            },
          });
          return values;
        },
      ],
    ],
  });

  expect((await generator.generate(["rule"], { minify: true, preflights: false })).css).toEqual(".rule{color:red;}");
  expect(reads).toEqual(1);
});

it("captures an async rule iterator next method once", async () => {
  let reads = 0;
  const generator = await createGenerator({
    rules: [
      [
        /^rule$/,
        () => {
          const values = (async function* () {
            yield { color: "red" };
          })();
          const next = values.next;
          Object.defineProperty(values, "next", {
            get() {
              if (++reads > 1) throw new Error("next was read twice");
              return next;
            },
          });
          return values;
        },
      ],
    ],
  });

  expect((await generator.generate(["rule"], { minify: true, preflights: false })).css).toEqual(".rule{color:red;}");
  expect(reads).toEqual(1);
});

it("reads each sync rule iterator value once", async () => {
  let reads = 0;
  const generator = await createGenerator({
    rules: [
      [
        /^rule$/,
        () => {
          const values = (function* () {
            yield { color: "red" };
          })();
          const next = values.next;
          values.next = () => {
            const step = next.call(values);
            if (!step.done)
              Object.defineProperty(step, "value", {
                get() {
                  return { color: ++reads === 1 ? "red" : "blue" };
                },
              });
            return step;
          };
          return values;
        },
      ],
    ],
  });

  expect((await generator.generate(["rule"], { minify: true, preflights: false })).css).toEqual(".rule{color:red;}");
  expect(reads).toEqual(1);
});

it("reads each async rule iterator value once", async () => {
  let reads = 0;
  const generator = await createGenerator({
    rules: [
      [
        /^rule$/,
        () => {
          const values = (async function* () {
            yield { color: "red" };
          })();
          const next = values.next;
          values.next = async () => {
            const step = await next.call(values);
            if (!step.done)
              Object.defineProperty(step, "value", {
                get() {
                  return { color: ++reads === 1 ? "red" : "blue" };
                },
              });
            return step;
          };
          return values;
        },
      ],
    ],
  });

  expect((await generator.generate(["rule"], { minify: true, preflights: false })).css).toEqual(".rule{color:red;}");
  expect(reads).toEqual(1);
});

it("rejects primitive sync rule iterator steps", async () => {
  const generator = await createGenerator({
    rules: [
      [
        /^rule$/,
        () => {
          const values = (function* () {
            yield { color: "red" };
          })();
          let calls = 0;
          values.next = () => (++calls === 1 ? (1 as never) : { done: true, value: undefined });
          return values;
        },
      ],
    ],
  });

  await expect(generator.generate(["rule"], { minify: true, preflights: false })).rejects.toThrow(TypeError);
});

it("rejects primitive async rule iterator steps", async () => {
  const generator = await createGenerator({
    rules: [
      [
        /^rule$/,
        () => {
          const values = (async function* () {
            yield { color: "red" };
          })();
          let calls = 0;
          values.next = async () => (++calls === 1 ? (1 as never) : { done: true, value: undefined });
          return values;
        },
      ],
    ],
  });

  await expect(generator.generate(["rule"], { minify: true, preflights: false })).rejects.toThrow(TypeError);
});

it("rule-generator bail out", async () => {
  const uno = await createGenerator({
    rules: [
      [
        /^rule-(.*)$/,
        function () {
          return {
            content: '"fallback"',
          };
        },
      ],
      [
        /^rule-(.*)$/,
        function* ([_, str]) {
          if (str === "bail") {
            return; // early return should still work
          }
          yield {
            color: str,
          };
          yield {
            "font-size": "12px",
          };
        },
      ],
    ],
  });
  expect((await uno.generate("rule-bail rule-red")).css).toMatchInlineSnapshot(`
      "/* layer: utilities */
      .rule-bail{content:"fallback";}
      .rule-red{color:red;}
      .rule-red{font-size:12px;}"
    `);
});
