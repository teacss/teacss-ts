import { describe, expect, test } from "bun:test";
import { cn, recipe } from "@teacss/classes";
import { createGenerator, type Preset } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { generate, parse, walk } from "css-tree";
import { transform } from "lightningcss";
import { presetOfficial, shortcuts } from "../src";

// Independent CSS contract: do not derive expected geometry from shortcut bodies.
const P = "var(--bg-pattern-primary-color,currentColor)";
const N = "var(--bg-pattern-neutral-color,var(--bg-pattern-primary-color,currentColor))";
const expected: Record<string, { image: string; size?: string }> = {
  "bg-pattern-checkerboard": {
    image: `conic-gradient(${P} 25%,transparent 0 50%,${P} 0 75%,transparent 0)`,
    size: "64px 64px",
  },
  "bg-pattern-checkerboard-grid": {
    image: `linear-gradient(to right,transparent 50%,${P} 50% calc(50% + 1px),transparent calc(50% + 1px)),linear-gradient(to bottom,transparent 50%,${P} 50% calc(50% + 1px),transparent calc(50% + 1px)),conic-gradient(${N} 25%,transparent 0 50%,${N} 0 75%,transparent 0)`,
    size: "32px 32px,32px 32px,64px 64px",
  },
  "bg-pattern-crosshatch-art": {
    image: `repeating-linear-gradient(22.5deg,transparent 0 2px,${P} 2px 3px,transparent 3px 8px),repeating-linear-gradient(67.5deg,transparent 0 2px,${P} 2px 3px,transparent 3px 8px),repeating-linear-gradient(112.5deg,transparent 0 2px,${P} 2px 3px,transparent 3px 8px),repeating-linear-gradient(157.5deg,transparent 0 2px,${P} 2px 3px,transparent 3px 8px)`,
  },
  "bg-pattern-diagonal-stripes": {
    image: `repeating-linear-gradient(45deg,transparent 0 2px,${P} 2px 4px)`,
  },
  "bg-pattern-dense-hatch": {
    image: `repeating-linear-gradient(135deg,${P} 0 1px,transparent 1px 5px)`,
  },
  "bg-pattern-diagonal": {
    image: `repeating-linear-gradient(45deg,${P} 0 1px,transparent 1px 12px)`,
  },
  "bg-pattern-dot-grid": {
    image: `radial-gradient(circle,${P} 0 1px,transparent 1.5px)`,
    size: "16px 16px",
  },
  "bg-pattern-fine-grain": {
    image: `radial-gradient(circle at 25% 25%,${P} 0 0.75px,transparent 1.2px),radial-gradient(circle at 75% 75%,${N} 0 0.75px,transparent 1.2px)`,
    size: "6px 6px,6px 6px",
  },
  "bg-pattern-graph-paper": {
    image: `linear-gradient(to right,transparent 50%,${P} 50% calc(50% + 1px),transparent calc(50% + 1px)),linear-gradient(to bottom,transparent 50%,${P} 50% calc(50% + 1px),transparent calc(50% + 1px))`,
    size: "20px 20px",
  },
  "bg-pattern-line-grid": {
    image: `repeating-linear-gradient(to bottom,transparent 0 12px,${P} 12px 13px,transparent 13px 24px)`,
    size: "100% 24px",
  },
  "bg-pattern-sparse-grain": {
    image: `radial-gradient(circle at 28% 24%,${P} 0 1px,transparent 1.5px),radial-gradient(circle at 72% 68%,${N} 0 0.85px,transparent 1.3px)`,
    size: "72px 72px,96px 96px",
  },
  "bg-pattern-reverse-diagonal": {
    image: `repeating-linear-gradient(-45deg,${P} 0 1px,transparent 1px 12px)`,
  },
};
const names = Object.keys(expected);

function create(preflight: boolean | "on-demand" = false, outputToCssLayers = false) {
  return createGenerator<Theme>({ presets: [presetStandard({ preflight }) as unknown as Preset<Theme>, presetOfficial()], outputToCssLayers });
}

function declarations(css: string, selector?: string) {
  const entries: [string, string, boolean][] = [];
  walk(parse(css), {
    visit: "Rule",
    enter(node) {
      if (selector !== undefined && generate(node.prelude) !== selector) return;
      node.block.children.forEach((entry) => {
        if (entry.type === "Declaration") entries.push([entry.property, generate(entry.value), !!entry.important]);
      });
    },
  });
  return entries.sort(([left], [right]) => left.localeCompare(right));
}

function selectors(css: string) {
  const entries: string[] = [];
  walk(parse(css), {
    visit: "Rule",
    enter(node) {
      const selector = generate(node.prelude);
      if (selector.startsWith(".bg-pattern-")) entries.push(selector);
    },
  });
  return [...new Set(entries)].sort();
}

function optimize(css: string) {
  const result = transform({ filename: "fixture.css", code: Buffer.from(css), minify: true });
  expect(result.warnings).toEqual([]);
  return result.code.toString();
}

function expectedCss(name: string) {
  const { image, size } = expected[name]!;
  return `.${name}{background-image:${image};${size ? `background-size:${size};` : ""}}`;
}

describe("Official background patterns", () => {
  test("registers precisely twelve complete public patterns in Official", async () => {
    const registered = shortcuts.filter(([name]) => typeof name === "string" && name.startsWith("bg-pattern-"));
    expect(registered.map(([name]) => name).sort()).toEqual([...names].sort());
    const standard = await createGenerator({ presets: [presetStandard()] });
    expect((await standard.generate(names.join(" "), { preflights: false })).matched).toEqual(new Set());
    for (const [, body] of registered) {
      expect(Array.isArray(body)).toBe(true);
      const leaves = body as string[];
      expect((await standard.generate(leaves.join(" "), { preflights: false })).matched).toEqual(new Set(leaves));
    }
  });

  test("rejects excluded designs, base classes, alternate syntax and old prefixes", async () => {
    const excluded = ["bg-pattern-letter-grid", "bg-pattern-fading-hatch", "bg-pattern-honeycomb", "bg-pattern-concentric-squares", "bg-pattern", "bg-pattern--graph-paper", "bg-pattern:graph-paper", ...names.map((name) => name.replace("bg-pattern-", "background-pattern-"))];
    expect((await (await create()).generate(excluded.join(" "))).matched).toEqual(new Set());
  });

  test("generates only requested patterns without global paint defaults or theme dependencies", async () => {
    const generator = await create("on-demand");
    const empty = await generator.generate("");
    expect(selectors(empty.css)).toEqual([]);
    const single = await generator.generate("bg-pattern-fine-grain");
    expect(selectors(single.css)).toEqual([".bg-pattern-fine-grain"]);
    expect(single.css).not.toContain("--color-neutral-");
    expect(single.css).not.toContain("--color-primary-");
    expect(single.css).not.toMatch(/--bg-pattern-(?:primary|neutral)-color\s*:/u);
    expect(single.css).not.toContain("@property --bg-pattern-");
    const all = await generator.generate(names.join(" "));
    expect(all.matched).toEqual(new Set(names));
    expect(selectors(all.css)).toEqual(names.map((name) => `.${name}`).sort());
    for (const name of names) expect(declarations(all.css, `.${name}`)).toEqual(declarations(expectedCss(name)));
  });

  for (const preflight of [true, "on-demand", false] as const) {
    for (const layers of [false, true]) {
      for (const minify of [false, true]) {
        for (const name of names) {
          test(`${name}: complete geometry (preflight=${preflight}, layers=${layers}, minify=${minify})`, async () => {
            const { css, matched } = await (await create(preflight, layers)).generate(name);
            expect(matched).toEqual(new Set([name]));
            const actual = minify ? optimize(css) : css;
            const reference = minify ? optimize(expectedCss(name)) : expectedCss(name);
            expect(selectors(actual)).toEqual([`.${name}`]);
            expect(declarations(actual, `.${name}`)).toEqual(declarations(reference, `.${name}`));
          });
        }

        test(`className paint inputs retain both role dependencies (preflight=${preflight}, layers=${layers}, minify=${minify})`, async () => {
          const tokens = ["bg-pattern-checkerboard-grid", "$bg-pattern-primary-color:$color-primary-700", "$bg-pattern-neutral-color:$color-neutral-500"];
          const { css, matched } = await (await create(preflight, layers)).generate(tokens.join(" "));
          expect(matched).toEqual(new Set(tokens));
          const actual = minify ? optimize(css) : css;
          const entries = declarations(actual);
          expect(entries).toContainEqual(["--bg-pattern-primary-color", "var(--color-primary-700)", false]);
          expect(entries).toContainEqual(["--bg-pattern-neutral-color", "var(--color-neutral-500)", false]);
          expect(entries.some(([property]) => property === "--color-primary-700")).toBe(preflight !== false);
          expect(entries.some(([property]) => property === "--color-neutral-500")).toBe(preflight !== false);
        });
      }
    }
  }

  test("keeps layered paints independent and leaves explicit values to CSS", async () => {
    const generator = await create("on-demand");
    const tokens = ["bg-pattern-fine-grain", "$bg-pattern-primary-color:[color-mix(in_oklab,var(--color-neutral-700)_55%,transparent)]", "$bg-pattern-neutral-color:[color-mix(in_oklab,var(--color-primary-800)_45%,transparent)]"];
    const { css, matched } = await generator.generate(tokens.join(" "));
    expect(matched).toEqual(new Set(tokens));
    const entries = declarations(css);
    expect(entries).toContainEqual(["--bg-pattern-primary-color", "color-mix(in oklab,var(--color-neutral-700) 55%,transparent)", false]);
    expect(entries).toContainEqual(["--bg-pattern-neutral-color", "color-mix(in oklab,var(--color-primary-800) 45%,transparent)", false]);
    expect(entries.some(([property]) => property === "--color-neutral-700")).toBe(true);
    expect(entries.some(([property]) => property === "--color-primary-800")).toBe(true);
    for (const [token, value] of [
      ["$bg-pattern-primary-color:transparent", "transparent"],
      ["$bg-pattern-primary-color:[not-a-color]", "not-a-color"],
    ]) {
      const output = await generator.generate(`bg-pattern-fine-grain ${token}`);
      expect(output.matched).toEqual(new Set(["bg-pattern-fine-grain", token]));
      expect(declarations(output.css)).toContainEqual(["--bg-pattern-primary-color", value, false]);
      expect(declarations(output.css, ".bg-pattern-fine-grain")).toEqual(declarations(expectedCss("bg-pattern-fine-grain")));
    }
  });

  test("applies conditions and importance to every leaf without adding drawing properties", async () => {
    const generator = await create();
    for (const name of names) {
      const token = `${name}!@md@hover`;
      const { css, matched } = await generator.generate(token);
      expect(matched).toEqual(new Set([token]));
      expect(css).toContain("@media (min-width: 1024px)");
      expect(css).toContain(":hover");
      expect(declarations(css)).toEqual(declarations(expectedCss(name)).map(([property, value]) => [property, value, true]));
    }
  });

  test("preserves shortcut identities while recipe variants select one drawing and caller utilities override", async () => {
    expect(cn(...names)).toBe(names.join(" "));
    expect(cn("bg-pattern-graph-paper", "bg-pattern-dot-grid")).toBe("bg-pattern-graph-paper bg-pattern-dot-grid");
    const pattern = recipe({
      defaults: { root: "$bg-pattern-primary-color:$color-primary-700" },
      variants: { drawing: { graph: { root: "bg-pattern-graph-paper" }, dots: { root: "bg-pattern-dot-grid" } } },
      defaultVariants: { drawing: "graph" },
    });
    expect(pattern().root()).toBe("$bg-pattern-primary-color:$color-primary-700 bg-pattern-graph-paper");
    const classes = pattern({ drawing: "dots" }).root({ className: "$bg-pattern-primary-color:$color-neutral-500 bg-size:[24px_24px] bg-image:none" });
    expect(classes).toBe("bg-pattern-dot-grid $bg-pattern-primary-color:$color-neutral-500 bg-size:[24px_24px] bg-image:none");
    const { css, matched } = await (await create()).generate(classes);
    expect(matched).toEqual(new Set(classes.split(" ")));
    expect(selectors(css)).toEqual([".bg-pattern-dot-grid"]);
    expect(declarations(css)).toContainEqual(["background-image", "none", false]);
    expect(declarations(css)).toContainEqual(["background-size", "24px 24px", false]);
  });
});
