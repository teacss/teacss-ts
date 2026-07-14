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
