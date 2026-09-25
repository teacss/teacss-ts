import { expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";

it("filters blocked variant branches before rule matching and shortcut expansion", async () => {
  const handled: string[] = [];
  const generator = await createGenerator({
    blocklist: ["blocked:before", /^blocked:after$/g],
    variants: [(matcher) => (matcher === "combo:test" ? [{ matcher: "blocked:before" }, { matcher: "allowed:test" }, { matcher: "blocked:after" }] : undefined)],
    rules: [
      [
        /^(blocked:before|allowed:test)$/,
        ([name]) => {
          handled.push(name);
          return { color: name === "allowed:test" ? "green" : "red" };
        },
      ],
      ["leaf:test", { background: "blue" }],
    ],
    shortcuts: [["blocked:after", "leaf:test"]],
  });

  const result = await generator.generate(["combo:test"], { minify: true });
  expect(result.css).toEqual(".combo\\:test{color:green;}");
  expect([...result.matched]).toEqual(["combo:test"]);
  expect(handled).toEqual(["allowed:test"]);
  expect(generator.blocked.has("combo:test")).toEqual(false);
  expect((await generator.generate(["combo:test"], { minify: true })).css).toEqual(result.css);
  expect(handled).toEqual(["allowed:test"]);
});

it("keeps wholly blocked variant results out of unmatched diagnostics", async () => {
  const generator = await createGenerator({
    unmatched: "error",
    blocklist: ["blocked:a", "blocked:b"],
    variants: [(matcher) => (matcher === "combo:blocked" ? [{ matcher: "blocked:a" }, { matcher: "blocked:b" }] : undefined)],
    rules: [[/^blocked:/, () => ({ color: "red" })]],
  });

  const result = await generator.generate(["combo:blocked"], { minify: true });
  expect(result.css).toEqual("");
  expect([...result.matched]).toEqual([]);
  expect(result.diagnostics.unmatched).toEqual([]);
  expect(generator.blocked.has("combo:blocked")).toEqual(true);
});

it("basic variants", async () => {
  const uno = await createGenerator({
    rules: [
      ["text-red:test", { color: "red" }],
      ["text-green:test", { color: "green" }],
    ],
    variants: [
      {
        name: "foo",
        multiPass: false,
        match: (matcher) => {
          if (matcher.startsWith("v-")) {
            return {
              matcher: matcher.slice(2),
            };
          }
        },
      },
    ],
  });

  const { css } = await uno.generate("v-text-red:test", { preflights: false });
  expect(css).toMatchInlineSnapshot(`
    "/* layer: utilities */
    .v-text-red\\:test{color:red;}"
  `);
});

it("variants with multiple returns", async () => {
  const uno = await createGenerator({
    rules: [
      ["text-red:test", { color: "red" }],
      ["text-green:test", { color: "green" }],
    ],
    variants: [
      {
        name: "foo",
        multiPass: false,
        match: (matcher) => {
          if (matcher.startsWith("v-")) {
            return [
              {
                matcher: matcher.slice(2),
              },
              {
                matcher: matcher.slice(2).replace("red", "green"),
              },
            ];
          }
        },
      },
    ],
  });

  const { css } = await uno.generate("v-text-red:test", { preflights: false });
  expect(css).toMatchInlineSnapshot(`
    "/* layer: utilities */
    .v-text-red\\:test{color:red;}
    .v-text-red\\:test{color:green;}"
  `);
});

it("variants with multiple returns with selector modifier", async () => {
  const uno = await createGenerator({
    rules: [
      ["text-red:test", { color: "red" }],
      ["text-green:test", { color: "green" }],
    ],
    variants: [
      {
        name: "hover",
        match: (matcher) => {
          if (matcher.startsWith("hover:")) {
            return {
              matcher: matcher.slice(6),
              selector: (input) => `${input}:hover`,
            };
          }
        },
      },
      {
        name: "foo",
        multiPass: false,
        match: (matcher) => {
          if (matcher.startsWith("v-")) {
            return [
              {
                matcher: matcher.slice(2),
              },
              {
                matcher: matcher.slice(2).replace("red", "green"),
                selector: (input) => `${input}:foo`,
              },
            ];
          }
        },
      },
    ],
  });

  const { css } = await uno.generate("hover:v-text-red:test", { preflights: false });
  expect(css).toMatchInlineSnapshot(`
    "/* layer: utilities */
    .hover\\:v-text-red\\:test:hover{color:red;}
    .hover\\:v-text-red\\:test:foo:hover{color:green;}"
  `);
});

it("variants with multiple returns with partial match", async () => {
  const uno = await createGenerator({
    rules: [
      ["text-red:test", { color: "red" }],
      ["text-green:test", { color: "green" }],
    ],
    variants: [
      {
        name: "hover",
        match: (matcher) => {
          if (matcher.startsWith("hover:")) {
            return {
              matcher: matcher.slice(6),
              selector: (input) => `${input}:hover`,
            };
          }
        },
      },
      {
        name: "foo",
        multiPass: false,
        match: (matcher) => {
          if (matcher.startsWith("v-")) {
            return [
              {
                // use this variant to trigger another variant
                matcher: `hover:${matcher.slice(2)}`,
              },
              {
                matcher: `hover:${matcher.slice(2).replace("red", "green")}`,
                selector: (input) => `${input}:foo`,
              },
              {
                // this doesn't match, but the rest should still work
                matcher: `hover:${matcher.slice(2).replace("red", "blue")}`,
              },
            ];
          }
        },
      },
    ],
  });

  const { css } = await uno.generate("v-text-red:test", { preflights: false });
  expect(css).toMatchInlineSnapshot(`
    "/* layer: utilities */
    .v-text-red\\:test:hover{color:red;}
    .v-text-red\\:test:hover:foo{color:green;}"
  `);
});
