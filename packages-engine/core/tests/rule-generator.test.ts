import { expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";

it("gives shortcut leaf rules their current selector after variant matching", async () => {
  const observed: string[][] = [];
  const generator = await createGenerator({
    shortcuts: { swatch: "tone:red@active" },
    variants: [(token) => (token.endsWith("@active") ? { matcher: token.slice(0, -7), selector: (selector) => `${selector}:hover` } : undefined)],
    rules: [
      [
        /^tone:red$/,
        (_match, context) => {
          observed.push([context.rawSelector, context.currentSelector, context.variantMatch[0], context.variantMatch[1]]);
          return { color: "red" };
        },
      ],
    ],
  });
  const result = await generator.generate(["swatch"], { minify: true, preflights: false });
  expect(observed).toEqual([["swatch", "tone:red", "tone:red@active", "tone:red"]]);
  expect(result.css).toEqual(".swatch:hover{color:red;}");
});

it("keeps current selectors local to concurrent shortcut leaf parses", async () => {
  const observed: string[] = [];
  const generator = await createGenerator({
    shortcuts: { swatch: "tone:red tone:blue" },
    rules: [
      [
        /^tone:(red|blue)$/,
        async (_match, context) => {
          await Promise.resolve();
          observed.push(context.currentSelector);
          return { color: "red" };
        },
      ],
    ],
  });
  await generator.generate(["swatch"], { preflights: false });
  expect(observed).toEqual(["tone:red", "tone:blue"]);
});

it("public parseUtil derives the current selector without changing its caller context", async () => {
  let currentSelector: string | undefined;
  const generator = await createGenerator({
    rules: [
      [
        /^tone:red$/,
        (_match, context) => {
          currentSelector = context.currentSelector;
          return { color: "red" };
        },
      ],
    ],
  });
  const context = generator.makeContext("outer", (await generator.matchVariants("outer"))[0]);
  await generator.parseUtil("tone:red", context);
  expect(currentSelector).toEqual("tone:red");
  expect(context.currentSelector).toEqual("outer");
});

it("binds a detached rule context to the parse configuration across variant reloads", async () => {
  let rendered: string | undefined;
  const generator = await createGenerator({
    postprocess: [
      (utility) => {
        utility.entries.push(["--config", "old"]);
      },
    ],
    variants: [
      async (token) => {
        if (token === "tone:red")
          await generator.setConfig({
            postprocess: [
              (utility) => {
                utility.entries.push(["--config", "new"]);
              },
            ],
          });
        return undefined;
      },
    ],
    rules: [
      [
        /^tone:red$/,
        (_match, context) => {
          rendered = context.constructCSS({ color: "red" });
          return rendered;
        },
      ],
    ],
  });
  const context = { ...generator.makeContext("outer", (await generator.matchVariants("outer"))[0]) };
  await generator.parseUtil("tone:red", context);
  expect(rendered).toEqual(".outer{color:red;--config:old;}");
});

it("matches declaration names even when Object.prototype exposes those keys", async () => {
  const names = ["toString:test", "constructor:test", "__proto__:test"];
  const descriptors = names.map((name) => Object.getOwnPropertyDescriptor(Object.prototype, name));
  try {
    for (const name of names) Object.defineProperty(Object.prototype, name, { configurable: true, value: () => "inherited" });
    const uno = await createGenerator({
      rules: [
        ["toString:test", { color: "red" }],
        ["constructor:test", { color: "blue" }],
        ["__proto__:test", { color: "green" }],
      ],
    });

    expect((await uno.generate(new Set(["toString:test"]), { preflights: false })).css).toContain(".toString\\:test{color:red;}");
    expect((await uno.generate(new Set(["constructor:test"]), { preflights: false })).css).toContain(".constructor\\:test{color:blue;}");
    expect((await uno.generate(new Set(["__proto__:test"]), { preflights: false })).css).toContain(".__proto__\\:test{color:green;}");
    expect((await uno.generate(new Set(["0"]), { preflights: false })).css).toEqual("");
  } finally {
    for (const [index, name] of names.entries()) {
      const descriptor = descriptors[index];
      if (descriptor) Object.defineProperty(Object.prototype, name, descriptor);
      else Reflect.deleteProperty(Object.prototype, name);
    }
  }
});

it("keeps static and dynamic rule priority in declaration order", async () => {
  const dynamicLater = await createGenerator({
    rules: [
      ["foo:test", { color: "red" }],
      [/^foo:test$/, () => ({ color: "blue" })],
    ],
  });
  const staticLater = await createGenerator({
    rules: [
      [/^foo:test$/, () => ({ color: "blue" })],
      ["foo:test", { color: "red" }],
    ],
  });
  const emptyDynamicFallsBack = await createGenerator({
    rules: [
      ["foo:test", { color: "red" }],
      [/^foo:test$/, () => undefined],
    ],
  });

  expect((await dynamicLater.generate(["foo:test"], { minify: true, preflights: false })).css).toEqual(".foo\\:test{color:blue;}");
  expect((await staticLater.generate(["foo:test"], { minify: true, preflights: false })).css).toEqual(".foo\\:test{color:red;}");
  expect((await emptyDynamicFallsBack.generate(["foo:test"], { minify: true, preflights: false })).css).toEqual(".foo\\:test{color:red;}");
});

it("tries every overlapping rule prefix until one matches", async () => {
  const generator = await createGenerator({
    rules: [[/^foo:test$/, () => ({ color: "red" }), { prefix: ["x", "xy"] }]],
  });

  const result = await generator.generate(["xyfoo:test"], { minify: true, preflights: false });

  expect(result.css).toEqual(".xyfoo\\:test{color:red;}");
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
      rules: [["safe:test", { color: "red" }]],
    });
    css = (await generator.generate(["safe:test", "evil-safe:test"], { minify: true, preflights: false })).css;
  } finally {
    if (previous) Object.defineProperty(Array.prototype, "2", previous);
    else delete (Array.prototype as unknown as Record<number, unknown>)[2];
  }

  expect(css).toEqual(".safe\\:test{color:red;}");
});

it("rule-generator", async () => {
  const uno = await createGenerator({
    rules: [
      [
        /^rule:test$/,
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
  expect((await uno.generate("rule:test")).css).toMatchInlineSnapshot(`
      "/* layer: utilities */
      .rule\\:test{color:red;}
      .rule\\:test{font-size:12px;}"
    `);
});

it("rule-generator async", async () => {
  const uno = await createGenerator({
    rules: [
      [
        /^rule:test$/,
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
  expect((await uno.generate("rule:test")).css).toMatchInlineSnapshot(`
      "/* layer: utilities */
      .rule\\:test{color:red;}
      .rule\\:test{font-size:12px;}
      .rule\\:test{font-weight:bold;}"
    `);
});

it("prefers an async rule iterator without reading its sync iterator", async () => {
  const generator = await createGenerator({
    rules: [
      [
        /^rule:test$/,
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

  expect((await generator.generate(["rule:test"], { minify: true, preflights: false })).css).toEqual(".rule\\:test{color:red;}");
});

it("captures a sync rule iterator next method once", async () => {
  let reads = 0;
  const generator = await createGenerator({
    rules: [
      [
        /^rule:test$/,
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

  expect((await generator.generate(["rule:test"], { minify: true, preflights: false })).css).toEqual(".rule\\:test{color:red;}");
  expect(reads).toEqual(1);
});

it("captures an async rule iterator next method once", async () => {
  let reads = 0;
  const generator = await createGenerator({
    rules: [
      [
        /^rule:test$/,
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

  expect((await generator.generate(["rule:test"], { minify: true, preflights: false })).css).toEqual(".rule\\:test{color:red;}");
  expect(reads).toEqual(1);
});

it("reads each sync rule iterator value once", async () => {
  let reads = 0;
  const generator = await createGenerator({
    rules: [
      [
        /^rule:test$/,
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

  expect((await generator.generate(["rule:test"], { minify: true, preflights: false })).css).toEqual(".rule\\:test{color:red;}");
  expect(reads).toEqual(1);
});

it("reads each async rule iterator value once", async () => {
  let reads = 0;
  const generator = await createGenerator({
    rules: [
      [
        /^rule:test$/,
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

  expect((await generator.generate(["rule:test"], { minify: true, preflights: false })).css).toEqual(".rule\\:test{color:red;}");
  expect(reads).toEqual(1);
});

it("rejects primitive sync rule iterator steps", async () => {
  const generator = await createGenerator({
    rules: [
      [
        /^rule:test$/,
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

  await expect(generator.generate(["rule:test"], { minify: true, preflights: false })).rejects.toThrow(TypeError);
});

it("rejects primitive async rule iterator steps", async () => {
  const generator = await createGenerator({
    rules: [
      [
        /^rule:test$/,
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

  await expect(generator.generate(["rule:test"], { minify: true, preflights: false })).rejects.toThrow(TypeError);
});

it("rule-generator bail out", async () => {
  const uno = await createGenerator({
    rules: [
      [
        /^rule-(.*):test$/,
        function () {
          return {
            content: '"fallback"',
          };
        },
      ],
      [
        /^rule-(.*):test$/,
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
  expect((await uno.generate("rule-bail:test rule-red:test")).css).toMatchInlineSnapshot(`
      "/* layer: utilities */
      .rule-bail\\:test{content:"fallback";}
      .rule-red\\:test{color:red;}
      .rule-red\\:test{font-size:12px;}"
    `);
});
