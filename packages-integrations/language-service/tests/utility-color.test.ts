import { expect, it } from "bun:test";
import { createAutocomplete } from "@teacss/autocomplete";
import { createGenerator, symbols } from "@teacss/core";
import { presetStandard } from "@teacss/preset-standard";
import { getColorString } from "../src/utils/color";
import { getUtilityColor } from "../src/utils/utility-color";

it("derives color metadata from parsed utilities without full CSS generation", async () => {
  let parseCalls = 0;
  const generator = {
    config: { layers: {}, sortLayers: (layers: string[]) => layers },
    parentOrders: new Map<string, number>(),
    async generate() {
      throw new Error("full generation should not run");
    },
    async parseToken() {
      parseCalls++;
      return [[0, ".text-color\\:red", "color:red;", undefined, undefined, undefined, undefined]];
    },
  };

  expect(await getUtilityColor(generator as never, "text-color:red")).toEqual({
    colorString: "red",
    color: { red: 1, green: 0, blue: 0, alpha: 1 },
  });
  expect(parseCalls).toEqual(1);
});

it("uses Core UTF-16 code-unit ordering without locale collation", async () => {
  const generator = {
    config: {
      layers: { a: 0, z: 0, ä: 0 },
      mergeSelectors: true,
      sortLayers: (layers: string[]) => layers,
    },
    parentOrders: new Map<string, number>(),
    async parseToken() {
      return [
        [0, ".ä", "color:red;", "", { layer: "test:a", sort: 0 }, { currentSelector: ".ä" }],
        [0, ".z", "color:red;", "", { layer: "test:a", sort: 0 }, { currentSelector: ".z" }],
        [0, ".parent-z", "color:blue;", "@supports (z)", { layer: "test:a" }],
        [0, ".parent-ä", "color:green;", "@supports (ä)", { layer: "test:a" }],
        [0, ".layer-z", "color:purple;", "", { layer: "z" }],
        [0, ".layer-ä", "color:orange;", "", { layer: "ä" }],
      ];
    },
  };
  const localeCompare = String.prototype.localeCompare;
  String.prototype.localeCompare = () => {
    throw new Error("locale collation must not affect completion colors");
  };

  try {
    expect((await getUtilityColor(generator as never, "test:ordered")).colorString).toEqual("red");
  } finally {
    String.prototype.localeCompare = localeCompare;
  }
});

it("keeps raw and selector color ordering independent of parsed input order", async () => {
  const raw = [0, undefined, "z{color:blue;}", undefined, undefined, undefined, undefined];
  const selector = [0, ".x", "color:red;", undefined, undefined, undefined, undefined];
  const rawFirst = {
    config: { layers: {}, mergeSelectors: true, sortLayers: (layers: string[]) => layers },
    parentOrders: new Map<string, number>(),
    async parseToken() {
      return [[...raw], [...selector]];
    },
  };
  const selectorFirst = {
    config: { layers: {}, mergeSelectors: true, sortLayers: (layers: string[]) => layers },
    parentOrders: new Map<string, number>(),
    async parseToken() {
      return [[...selector], [...raw]];
    },
  };

  expect((await getUtilityColor(rawFirst as never, "test:ordered")).colorString).toEqual("blue");
  expect((await getUtilityColor(selectorFirst as never, "test:ordered")).colorString).toEqual("blue");
});

it("preserves generated rule ordering when one utility emits multiple colors", async () => {
  const generator = await createGenerator({
    rules: [["test:multi", [{ color: "red" }, { color: "blue" }]]],
  });

  expect((await getUtilityColor(generator, "test:multi")).colorString).toEqual("blue");
});

it("preserves generated custom-property ordering when resolving a color", async () => {
  const generator = await createGenerator({
    rules: [["test:variables", [{ "--brand": "red" }, { "--brand": "blue" }, { color: "var(--brand)" }]]],
  });

  expect((await getUtilityColor(generator, "test:variables")).colorString).toEqual("red");
});

it("does not classify a named color emitted as raw CSS", async () => {
  const generator = await createGenerator({
    rules: [[/^raw:color$/, () => "rebeccapurple"]],
  });

  expect((await getUtilityColor(generator, "raw:color")).colorString).toEqual(undefined);
});

it("preserves custom generated layer ordering", async () => {
  const generator = await createGenerator({
    layers: { early: 1, late: 2 },
    sortLayers: (layers) => [...layers].reverse(),
    rules: [
      [
        "test:ordered",
        [
          { color: "red", [symbols.layer]: "late" },
          { color: "blue", [symbols.layer]: "early" },
        ],
      ],
    ],
  });

  expect((await getUtilityColor(generator, "test:ordered")).colorString).toEqual("red");
});

it("preserves generated media-parent ordering", async () => {
  const generator = await createGenerator({
    rules: [
      [
        "test:ordered",
        [
          { color: "red", [symbols.parent]: "@media (min-width:64rem)" },
          { color: "blue", [symbols.parent]: "@media (min-width:32rem)" },
        ],
      ],
    ],
  });

  expect((await getUtilityColor(generator, "test:ordered")).colorString).toEqual("blue");
});

it("orders a @container parent the way Core does, not as a width query", async () => {
  const generator = await createGenerator({
    rules: [
      [
        "test:ordered",
        [
          { color: "red", [symbols.parent]: "@media (min-width: 100px)" },
          { color: "blue", [symbols.parent]: "@container (min-width: 36rem)" },
        ],
      ],
    ],
  });

  const generated = (await generator.generate(new Set(["test:ordered"]), { preflights: false, safelist: false })).css;
  expect(getColorString(generated)).toEqual("blue");
  expect((await getUtilityColor(generator, "test:ordered")).colorString).toEqual("blue");
});

it("orders a negated media parent the way Core does, not by the width it excludes", async () => {
  const generator = await createGenerator({
    rules: [
      [
        "test:ordered",
        [
          { color: "red", [symbols.parent]: "@media (min-width: 100px)" },
          { color: "blue", [symbols.parent]: "@media not (min-width: 1024px)" },
        ],
      ],
    ],
  });

  const generated = (await generator.generate(new Set(["test:ordered"]), { preflights: false, safelist: false })).css;
  expect(getColorString(generated)).toEqual("blue");
  expect((await getUtilityColor(generator, "test:ordered")).colorString).toEqual("blue");
});

it("reads a media width case-insensitively the way Core does", async () => {
  const generator = await createGenerator({
    rules: [
      [
        "test:ordered",
        [
          { color: "blue", [symbols.parent]: "@MEDIA (MIN-WIDTH: 100REM)" },
          { color: "red", [symbols.parent]: "@media (min-width: 900px)" },
        ],
      ],
    ],
  });

  const generated = (await generator.generate(new Set(["test:ordered"]), { preflights: false, safelist: false })).css;
  expect(getColorString(generated)).toEqual("red");
  expect((await getUtilityColor(generator, "test:ordered")).colorString).toEqual("red");
});

it("tolerates whitespace inside a media width the way Core does", async () => {
  const generator = await createGenerator({
    rules: [
      [
        "test:ordered",
        [
          { color: "blue", [symbols.parent]: "@media ( min-width : 1000px )" },
          { color: "red", [symbols.parent]: "@media (min-width: 900px)" },
        ],
      ],
    ],
  });

  const generated = (await generator.generate(new Set(["test:ordered"]), { preflights: false, safelist: false })).css;
  expect(getColorString(generated)).toEqual("red");
  expect((await getUtilityColor(generator, "test:ordered")).colorString).toEqual("red");
});

it("preserves selector merging before extracting selector colors", async () => {
  const fixedSelector = (selector: string) => ({ [symbols.selector]: () => selector, padding: "1px" });
  const generator = await createGenerator({
    rules: [
      ["test:one", fixedSelector("#fff")],
      ["test:two", fixedSelector("#000")],
    ],
    shortcuts: { stack: "test:one test:two" },
  });

  const generated = (await generator.generate(new Set(["stack"]), { preflights: false, safelist: false })).css;
  expect(getColorString(generated)).toEqual("#000");
  expect((await getUtilityColor(generator, "stack")).colorString).toEqual("#000");
});

it("preserves last-occurrence deduplication when selector merging is disabled", async () => {
  const generator = await createGenerator({
    mergeSelectors: false,
    rules: [
      [/^test:a$/, () => ".x{color:red;}"],
      [/^test:b$/, () => ".x{color:blue;}"],
      [/^test:c$/, () => ".x{color:red;}"],
    ],
    shortcuts: { stack: "test:a test:b test:c" },
  });

  const generated = (await generator.generate(new Set(["stack"]), { preflights: false, safelist: false })).css;
  expect(getColorString(generated)).toEqual("blue");
  expect((await getUtilityColor(generator, "stack")).colorString).toEqual("blue");
});

it("retains property-like color text emitted in a custom selector", async () => {
  const generator = await createGenerator({
    rules: [[/^selector:color$/, () => ({ [symbols.selector]: () => "color:red", padding: "1px" })]],
  });

  const generated = (await generator.generate(new Set(["selector:color"]), { preflights: false, safelist: false })).css;
  expect((await getUtilityColor(generator, "selector:color")).colorString).toEqual(getColorString(generated));
});

it("preserves quoted scope-like text while normalizing a real selector scope placeholder", async () => {
  const generator = await createGenerator({
    rules: [[/^selector:scope$/, () => ({ [symbols.selector]: () => '[data-color="rgb(1 $$ 2 3)"] $$ .child', padding: "1px" })]],
  });

  const generated = (await generator.generate(new Set(["selector:scope"]), { preflights: false, safelist: false })).css;
  expect((await getUtilityColor(generator, "selector:scope")).colorString).toEqual(getColorString(generated));
});

it("preserves commented scope-like text while normalizing a real selector scope placeholder", async () => {
  const generator = await createGenerator({
    rules: [[/^selector:comment$/, () => ({ [symbols.selector]: () => ".parent/* rgb(1 $$ 2 3) */ $$ .child", padding: "1px" })]],
  });

  const generated = (await generator.generate(new Set(["selector:comment"]), { preflights: false, safelist: false })).css;
  expect((await getUtilityColor(generator, "selector:comment")).colorString).toEqual(getColorString(generated));
});

it("splits composed parents only at top-level scope delimiters", async () => {
  const generator = {
    config: { layers: {}, mergeSelectors: true, sortLayers: (layers: string[]) => layers },
    parentOrders: new Map<string, number>(),
    async parseToken() {
      return [[0, ".probe", "padding:1px;", '@supports "quoted $$ value" /* rgb(1 $$ 2 3) */ [bracket $$ value] (group $$ value) $$ @media (min-width:1px)', undefined, undefined, undefined]];
    },
  };

  expect((await getUtilityColor(generator as never, "parent-scope")).colorString).toEqual("rgb(1 $$ 2 3)");
});

it("matches generated shortcut, condition, and arbitrary-color semantics", async () => {
  const generator = await createGenerator({
    presets: [presetStandard()],
    shortcuts: {
      "color-stack": "bg-color:red-500 bg-color:blue-500@md",
    },
  });

  const shortcutCSS = (await generator.generate(new Set(["color-stack"]), { preflights: false, safelist: false })).css;
  expect((await getUtilityColor(generator, "color-stack")).colorString).toEqual(getColorString(shortcutCSS));

  const arbitraryUtility = "bg-color:#3b82f6@md";
  const arbitraryCSS = (await generator.generate(new Set([arbitraryUtility]), { preflights: false, safelist: false })).css;
  expect((await getUtilityColor(generator, arbitraryUtility)).colorString).toEqual(getColorString(arbitraryCSS));
});

it("matches generated color metadata across the complete standard autocomplete corpus", async () => {
  // Autocomplete reads TypeScript-only config such as rulesStaticMap.
  const generator = await createGenerator({ presets: [presetStandard()] }, { engine: "ts" });
  const utilities = await createAutocomplete(generator).enumerate();
  const mismatches: Array<{ actual?: string; expected?: string; utility: string }> = [];

  for (const utility of utilities) {
    const actual = (await getUtilityColor(generator, utility)).colorString;
    const expected = getColorString((await generator.generate(new Set([utility]), { preflights: false, safelist: false })).css);
    if (actual !== expected) mismatches.push({ utility, actual, expected });
  }

  expect(mismatches).toEqual([]);
  // Resolving the whole standard corpus takes ~6s idle, so a 15s cap left only
  // ~2x for a loaded 12-way suite. This bounds a hang, not a latency target.
}, 60_000);

it("coalesces color derivation and caches colorless utilities", async () => {
  let parseCalls = 0;
  const generator = {
    config: { layers: {}, sortLayers: (layers: string[]) => layers },
    parentOrders: new Map<string, number>(),
    async parseToken() {
      parseCalls++;
      return [[0, ".p\\:4", "padding:1rem;", undefined, undefined, undefined, undefined]];
    },
  };

  const [first, second] = await Promise.all([getUtilityColor(generator as never, "p:4"), getUtilityColor(generator as never, "p:4")]);
  const third = await getUtilityColor(generator as never, "p:4");

  expect(first).toEqual({});
  expect(first === second).toEqual(true);
  expect(second === third).toEqual(true);
  expect(parseCalls).toEqual(1);
});

it("invalidates derived colors when the generator config identity changes", async () => {
  let color = "red";
  const generator = {
    config: { layers: {}, sortLayers: (layers: string[]) => layers },
    parentOrders: new Map<string, number>(),
    async parseToken() {
      return [[0, ".state", `color:${color};`, undefined, undefined, undefined, undefined]];
    },
  };

  const first = await getUtilityColor(generator as never, "state");
  color = "blue";
  generator.config = { layers: {}, sortLayers: (layers: string[]) => layers };
  const second = await getUtilityColor(generator as never, "state");

  expect(first.colorString).toEqual("red");
  expect(second.colorString).toEqual("blue");
  expect(first === second).toEqual(false);
});

it("retries when the generator config changes while a token is being parsed", async () => {
  const firstConfig = { layers: {}, sortLayers: (layers: string[]) => layers };
  const secondConfig = { layers: {}, sortLayers: (layers: string[]) => layers };
  let parseCalls = 0;
  const generator = {
    config: firstConfig,
    parentOrders: new Map<string, number>(),
    async parseToken() {
      parseCalls++;
      if (parseCalls === 1) {
        generator.config = secondConfig;
        return [[0, ".state", "color:red;", undefined, undefined, undefined, undefined]];
      }
      return [[0, ".state", "color:blue;", undefined, undefined, undefined, undefined]];
    },
  };

  expect((await getUtilityColor(generator as never, "state")).colorString).toEqual("blue");
  expect(parseCalls).toEqual(2);
});

it("retries color derivation after a rejected parse", async () => {
  let shouldFail = true;
  let parseCalls = 0;
  const generator = {
    config: { layers: {}, sortLayers: (layers: string[]) => layers },
    parentOrders: new Map<string, number>(),
    async parseToken() {
      parseCalls++;
      if (shouldFail) throw new Error("parse failed");
      return [[0, ".state", "color:red;", undefined, undefined, undefined, undefined]];
    },
  };

  await expect(getUtilityColor(generator as never, "state")).rejects.toThrow("parse failed");
  shouldFail = false;

  expect((await getUtilityColor(generator as never, "state")).colorString).toEqual("red");
  expect(parseCalls).toEqual(2);
});
