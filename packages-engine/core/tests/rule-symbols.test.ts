import { expect, it } from "bun:test";
import type { CSSEntriesInput, VariantHandler } from "@teacss/core";
import { createGenerator, symbols } from "@teacss/core";

it("excludes inherited handlers exposed while copying a symbol callback result", async () => {
  const first: VariantHandler = {};
  const handlers = [first, { selector: () => ".inherited" }];
  Object.setPrototypeOf(handlers, Object.assign([], { 1: handlers[1] }));
  Object.defineProperty(handlers, "0", {
    get() {
      Reflect.deleteProperty(handlers, "1");
      return first;
    },
  });
  const generator = await createGenerator({ rules: [[/^probe:test$/, () => ({ color: "red", [symbols.variants]: () => handlers })]] });

  expect((await generator.generate("probe:test", { minify: true })).css).toEqual(".probe\\:test{color:red;}");
});

it("excludes inherited handlers exposed while copying a symbol array", async () => {
  const first: VariantHandler = {};
  const handlers = [first, { selector: () => ".inherited" }];
  Object.setPrototypeOf(handlers, Object.assign([], { 1: handlers[1] }));
  Object.defineProperty(handlers, "0", {
    get() {
      Reflect.deleteProperty(handlers, "1");
      return first;
    },
  });
  const generator = await createGenerator({ rules: [[/^probe:test$/, () => ({ color: "red", [symbols.variants]: handlers })]] });

  expect((await generator.generate("probe:test", { minify: true })).css).toEqual(".probe\\:test{color:red;}");
});

it("passes only own handlers to a symbol callback when an earlier getter deletes a later slot", async () => {
  const generator = await createGenerator({
    rules: [
      [
        /^probe:test$/,
        (_match, context) => {
          const first: VariantHandler = {};
          const handlers = context.variantHandlers;
          handlers.push(first, { selector: () => ".inherited" });
          Object.setPrototypeOf(handlers, Object.assign([], { 1: handlers[1] }));
          Object.defineProperty(handlers, "0", {
            get() {
              Reflect.deleteProperty(handlers, "1");
              return first;
            },
          });
          return { color: "red", [symbols.variants]: (copied: VariantHandler[]) => copied };
        },
      ],
    ],
  });

  expect((await generator.generate("probe:test", { minify: true })).css).toEqual(".probe\\:test{color:red;}");
});

it("keeps the exported control-symbol table immutable", async () => {
  expect(Object.isFrozen(symbols)).toEqual(true);
  expect(Reflect.set(symbols, "body", "color")).toEqual(false);

  const generator = await createGenerator({ rules: [["plain:test", { color: "red" }]] });

  expect((await generator.generate("plain:test", { minify: true, preflights: false })).css).toEqual(".plain\\:test{color:red;}");
});

it("preserves an explicitly empty selector from a control symbol", async () => {
  const generator = await createGenerator({
    rules: [
      [
        "hidden:test",
        [
          [symbols.selector, () => ""],
          ["color", "red"],
        ] as CSSEntriesInput,
      ],
    ],
  });

  expect((await generator.generate("hidden:test", { minify: true, preflights: false })).css).toEqual("");
});

it("shortcuts-no-merge", async () => {
  const uno1 = await createGenerator({
    rules: [
      [
        /^color-(.*):test$/,
        function* ([, color]) {
          yield {
            color,
          };
          yield {
            "font-weight": "bold",
          };
        },
      ],
      [
        /^bg-(.*):test$/,
        function ([, color]) {
          return {
            "background-color": color,
          };
        },
      ],
    ],
    shortcuts: [["shortcut", "color-red:test bg-red:test"]],
  });
  expect((await uno1.generate("shortcut")).css).toMatchInlineSnapshot(`
      "/* layer: shortcuts */
      .shortcut{color:red;font-weight:bold;background-color:red;}"
    `);

  const uno2 = await createGenerator({
    rules: [
      [
        /^color-(.*):test$/,
        function* ([, color], ctx) {
          yield {
            color,
          };
          yield {
            "font-weight": "bold",
            [ctx.symbols.shortcutsNoMerge]: true,
          };
        },
      ],
      [
        /^bg-(.*):test$/,
        function ([, color]) {
          return {
            "background-color": color,
          };
        },
      ],
    ],
    shortcuts: [["shortcut", "color-red:test bg-red:test"]],
  });
  expect((await uno2.generate("shortcut")).css).toMatchInlineSnapshot(`
      "/* layer: shortcuts */
      .shortcut{font-weight:bold;}
      .shortcut{color:red;background-color:red;}"
    `);
});

it("variants", async () => {
  const uno1 = await createGenerator({
    rules: [
      [
        /^color-(.*):test$/,
        function* ([, color], ctx) {
          yield {
            color,
          };

          yield {
            color,
            [ctx.symbols.variants]: [
              {
                matcher: "foo",
                selector: (s) => `${s}:hover`,
                parent: "@supports (display: grid)",
              },
            ] as VariantHandler[],
          };
        },
      ],
    ],

    shortcuts: [["shortcut1", "color-red:test color-blue:test"]],
  });

  expect((await uno1.generate("color-red:test")).css).toMatchInlineSnapshot(`
      "/* layer: utilities */
      .color-red\\:test{color:red;}
      @supports (display: grid){
      .color-red\\:test:hover{color:red;}
      }"
    `);

  expect((await uno1.generate("shortcut1")).css).toMatchInlineSnapshot(`
      "/* layer: shortcuts */
      .shortcut1{color:red;color:blue;}
      @supports (display: grid){
      .shortcut1:hover{color:red;color:blue;}
      }"
    `);
});

it("keeps sibling rule outputs conditioned when a symbol callback clears its handler list", async () => {
  const generator = await createGenerator({
    rules: [
      [
        "tone:test",
        [
          { color: "red" },
          {
            color: "green",
            [symbols.variants]: (handlers: VariantHandler[]) => {
              handlers.splice(0);
              return handlers;
            },
          },
          { color: "blue" },
        ],
      ],
    ],
    variants: [(matcher) => (matcher.endsWith("@hover") ? { matcher: matcher.slice(0, -6), selector: (selector) => `${selector}:hover` } : undefined)],
  });

  expect((await generator.generate("tone:test@hover", { minify: true, preflights: false })).css).toEqual(".tone\\:test\\@hover:hover{color:red;}.tone\\:test\\@hover{color:green;}.tone\\:test\\@hover:hover{color:blue;}");
});

it("keeps appended symbol handlers local to one dynamic output and its shortcut expansion", async () => {
  const generator = await createGenerator({
    rules: [
      [
        /^tone:test$/,
        function* () {
          yield {
            color: "red",
            [symbols.variants]: (handlers: VariantHandler[]) => {
              handlers.push({ selector: (selector) => `${selector}:hover` });
              return handlers;
            },
          };
          yield { color: "blue" };
        },
      ],
    ],
    shortcuts: [["paint", "tone:test"]],
  });

  expect((await generator.generate("tone:test", { minify: true, preflights: false })).css).toEqual(".tone\\:test:hover{color:red;}.tone\\:test{color:blue;}");
  expect((await generator.generate("paint", { minify: true, preflights: false })).css).toEqual(".paint:hover{color:red;}.paint{color:blue;}");
});

it("parent", async () => {
  const uno1 = await createGenerator({
    rules: [
      [
        /^color-(.*):test$/,
        function* ([, color], ctx) {
          yield {
            color,
          };
          yield {
            [ctx.symbols.parent]: "@supports (display: grid)",
            color,
          };
          // CSS Entries style
          yield [
            [ctx.symbols.parent, "@supports (display: flex)"],
            ["color", color],
          ];
        },
      ],
    ],
  });
  expect((await uno1.generate("color-red:test")).css).toMatchInlineSnapshot(`
      "/* layer: utilities */
      .color-red\\:test{color:red;}
      @supports (display: flex){
      .color-red\\:test{color:red;}
      }
      @supports (display: grid){
      .color-red\\:test{color:red;}
      }"
    `);
});

it("selector", async () => {
  const uno1 = await createGenerator({
    rules: [
      [
        /^color-(.*):test$/,
        function* ([, color], ctx) {
          yield {
            color,
          };
          yield {
            [ctx.symbols.selector]: (s) => `${s}:hover`,
            color: `lighten(${color}, 10%)`,
          };
        },
      ],
    ],
  });
  expect((await uno1.generate("color-red:test")).css).toMatchInlineSnapshot(`
      "/* layer: utilities */
      .color-red\\:test{color:red;}
      .color-red\\:test:hover{color:lighten(red, 10%);}"
    `);
});

it("layer", async () => {
  const uno1 = await createGenerator({
    rules: [
      [
        /^color-(.*):test$/,
        function* ([, color], ctx) {
          yield {
            color,
            [ctx.symbols.layer]: color,
          };
        },
      ],
    ],
  });
  expect((await uno1.generate("color-red:test")).css).toMatchInlineSnapshot(`
      "/* layer: red */
      .color-red\\:test{color:red;}"
    `);
});

it("layer string", async () => {
  const uno1 = await createGenerator({
    rules: [
      [
        /^color-(.*):test$/,
        function* ([, color], ctx) {
          yield {
            color,
            [ctx.symbols.layer]: "custom-layer",
          };
        },
      ],
    ],
  });
  expect((await uno1.generate("color-red:test")).css).toMatchInlineSnapshot(`
      "/* layer: custom-layer */
      .color-red\\:test{color:red;}"
    `);
});

it("sort", async () => {
  const uno1 = await createGenerator({
    rules: [
      [
        /^color-(.*):test$/,
        function* (_, ctx) {
          yield {
            color: "green",
            [ctx.symbols.selector]: () => ".a",
            [ctx.symbols.sort]: 2,
          };
          yield {
            color: "red",
            [ctx.symbols.selector]: () => ".b",
            [ctx.symbols.sort]: 1,
          };
        },
      ],
    ],
  });
  expect((await uno1.generate("color-red:test")).css).toMatchInlineSnapshot(`
      "/* layer: utilities */
      .b{color:red;}
      .a{color:green;}"
    `);
});

it("hoist static rule", async () => {
  const uno = await createGenerator({
    rules: [
      [
        "foo:test",
        [
          { color: "red" },
          {
            [symbols.parent]: "@media (min-width: 640px)",
            [symbols.selector]: (s) => `${s}:hover`,
            color: "blue",
          },
        ],
      ],
    ],
  });
  const { css } = await uno.generate("foo:test", { preflights: false });
  expect(css).toMatchInlineSnapshot(`
    "/* layer: utilities */
    .foo\\:test{color:red;}
    @media (min-width: 640px){
    .foo\\:test:hover{color:blue;}
    }"
  `);
});

it("custom css body with apply variants", async () => {
  const style = `
    color: blue;
    .bar {
      font-size: 1rem;
    }
  `;
  const uno = await createGenerator({
    rules: [
      [
        "foo:test",
        [
          { color: "red" },
          {
            [symbols.body]: style,
          },
        ],
      ],
    ],
    variants: [
      {
        name: "hover",
        match: (matcher) => {
          if (matcher.startsWith("hover:")) {
            return {
              matcher: matcher.slice(6),
              selector: (s) => `${s}:hover`,
            };
          }
        },
      },
    ],
  });

  expect((await uno.generate("hover:foo:test")).css).toMatchInlineSnapshot(`
    "/* layer: utilities */
    .hover\\:foo\\:test:hover{color:red;}
    .hover\\:foo\\:test:hover{
        color: blue;
        .bar {
          font-size: 1rem;
        }
      }"
  `);
});
