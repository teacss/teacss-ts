import { afterEach, expect, it } from "bun:test";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { bundleAsync, type CustomAtRules, type VisitorFunction } from "lightningcss";
import type { LightningCSSOptions } from "vite";
import { createEasingImportVisitor } from "./easing-imports";

const roots: string[] = [];
afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});
const calculated = "cubic-bezier(calc(-1),-2,calc(-1),3)";
const literal = "cubic-bezier(-1,-2,-1,3)";
const corrected = "cubic-bezier(0, -2, 0, 3)";

function fixture(files: Record<string, string>) {
  const root = mkdtempSync(join(tmpdir(), "teacss-easing-imports-"));
  roots.push(root);
  for (const [file, code] of Object.entries(files)) writeFileSync(join(root, file), code);
  return root;
}

async function compile(root: string, options: LightningCSSOptions = {}, minify = false) {
  return bundleAsync({
    ...options,
    filename: join(root, "entry.module.css"),
    minify,
    cssModules: true,
    sourceMap: true,
    analyzeDependencies: true,
    resolver: {
      read: (filename) => readFileSync(filename, "utf8"),
      resolve: (id, from) => resolve(from, "..", id),
    },
    visitor: createEasingImportVisitor(options),
  });
}

it("repairs imported calculations while preserving matching invalid literals, module compositions, URLs and original map sources", async () => {
  const child = `.valid{animation-timing-function:${calculated};background:url(./asset.svg)}.invalid{animation-timing-function:${literal}}.mixed{animation-timing-function:${calculated};animation-timing-function:${literal};transition-timing-function:${literal};transition-timing-function:${calculated}}`;
  const other = `.other{transition:opacity 1s ${calculated};background:url(./other.svg)}`;
  const root = fixture({
    "entry.module.css": "@import './child.css' layer(theme);.entry{composes:other from './other.module.css';color:red}",
    "child.css": child,
    "other.module.css": other,
  });
  for (const minify of [false, true]) {
    const result = await compile(root, {}, minify);
    const output = result.code.toString().replace(/\s+/g, "");
    expect(output).toContain("animation-timing-function:cubic-bezier(0,-2,0,3)");
    expect(output).toContain("animation-timing-function:cubic-bezier(-1,-2,-1,3)");
    expect(output).toContain("transition-timing-function:cubic-bezier(0,-2,0,3)");
    expect(output).toContain("transition:opacity 1s cubic-bezier(0,-2,0,3)".replace(/\s/g, ""));
    expect(result.exports?.entry.composes).toMatchObject([{ type: "local", name: expect.stringContaining("other") }]);
    expect(result.dependencies).toEqual(
      expect.arrayContaining([expect.objectContaining({ type: "url", url: "./asset.svg", loc: expect.objectContaining({ filePath: join(root, "child.css") }) }), expect.objectContaining({ type: "url", url: "./other.svg", loc: expect.objectContaining({ filePath: join(root, "other.module.css") }) })]),
    );
    const map = JSON.parse(result.map?.toString() ?? "{}");
    expect(map.sourcesContent).toEqual(expect.arrayContaining([child, other]));
  }
});

it("repairs nested rules, important declarations and keyframes while preserving substitution fallbacks and opaque syntax", async () => {
  const root = fixture({
    "entry.module.css": "@import './child.css';",
    "child.css": `@supports (animation-timing-function:${literal}){.parent{color:red;& .nested{-webkit-animation-timing-function:${calculated}!important;--opaque:${calculated};content:'${calculated}'}}}@keyframes motion{from{animation-timing-function:${calculated}}to{animation-timing-function:${literal}}}.fallback{animation:var(--motion,1s ${calculated} motion)}`,
  });
  const output = (await compile(root)).code.toString();
  expect(output).toContain(`-webkit-animation-timing-function: ${corrected} !important`);
  expect(output).toContain(`animation-timing-function: ${corrected}`);
  expect(output).toContain("animation-timing-function: cubic-bezier(-1, -2, -1, 3)");
  expect(output).toContain(`--opaque: ${calculated}`);
  expect(output).toContain(`content: "${calculated}"`);
  expect(output).toContain("var(--motion, 1s cubic-bezier(calc(-1),-2,calc(-1),3) motion)");
  expect(output).toContain("@supports (animation-timing-function: cubic-bezier(-1,-2,-1,3))");
});

it("rebuilds source evidence for each bundle and composes the user's visitor factory", async () => {
  const root = fixture({ "entry.module.css": "@import './child.css';", "child.css": `.a{animation-timing-function:${calculated}}` });
  let calls = 0;
  const user: VisitorFunction<CustomAtRules> = () => {
    calls++;
    return {
      Declaration: {
        "animation-timing-function"(declaration) {
          expect(declaration.value).toMatchObject([{ x1: calls === 1 ? 0 : -1 }]);
        },
      },
    };
  };
  const options = { visitor: createEasingImportVisitor({ visitor: user }) };
  async function build() {
    return bundleAsync({ ...options, filename: join(root, "entry.module.css") });
  }
  expect((await build()).code.toString()).toContain(corrected);
  writeFileSync(join(root, "child.css"), `.a{animation-timing-function:${literal}}`);
  expect((await build()).code.toString()).toContain("cubic-bezier(-1, -2, -1, 3)");
  expect(calls).toBe(2);
});

it("preserves deliberate user changes and requires compiled evidence for preprocessors", async () => {
  const root = fixture({ "entry.module.css": "@import './child.css';", "child.css": `.a{animation-timing-function:${calculated}}` });
  const result = await compile(root, {
    visitor: {
      StyleSheet(stylesheet) {
        const rule = stylesheet.rules.find((rule) => rule.type === "style");
        if (rule?.type === "style" && rule.value.declarations) rule.value.declarations.declarations = [{ property: "animation-timing-function", vendorPrefix: [], value: [{ type: "ease" }] }];
        // Avoid returning LC's internal ignored @import rules as replacement AST.
        return { ...stylesheet, rules: stylesheet.rules.filter((rule) => rule.type !== "ignored") };
      },
    },
  });
  expect(result.code.toString()).toContain("animation-timing-function: ease");
  writeFileSync(join(root, "entry.module.css"), "@import './child.scss';");
  writeFileSync(join(root, "child.scss"), `.a{animation-timing-function:${calculated}}`);
  // A default filesystem bundle exposes no compiled-source evidence. Keep the
  // original no-guessing assertion, then exercise the captured read boundary.
  const uncaptured = await bundleAsync({ filename: join(root, "entry.module.css"), visitor: createEasingImportVisitor({}) });
  expect(uncaptured.code.toString()).toContain("cubic-bezier(-1, -2, -1, 3)");
  expect((await compile(root)).code.toString()).toContain(corrected);
});

it("does not use an entry file's authored calculations as evidence for transformed root input", async () => {
  const root = fixture({ "entry.module.css": `.root{animation-timing-function:${calculated}}` });
  const result = await bundleAsync({
    filename: join(root, "entry.module.css"),
    resolver: { read: () => `.root{animation-timing-function:${literal}}`, resolve: (id) => id },
    visitor: createEasingImportVisitor({}),
  });
  expect(result.code.toString()).toContain("cubic-bezier(-1, -2, -1, 3)");
});

it("presents repaired calculations to read-only user visitors without serializing unrelated variable ASTs", async () => {
  const root = fixture({ "entry.module.css": "@import './child.css';", "child.css": `.a{animation-timing-function:${calculated};color:var(--color)}` });
  let inspected = 0;
  const result = await compile(root, {
    visitor: {
      StyleSheet(stylesheet) {
        const rule = stylesheet.rules.find((rule) => rule.type === "style");
        if (rule?.type === "style") expect(rule.value.declarations?.declarations).toEqual(expect.arrayContaining([expect.objectContaining({ property: "animation-timing-function", value: [{ type: "cubic-bezier", x1: 0, y1: -2, x2: 0, y2: 3 }] })]));
        inspected++;
      },
      Rule: {
        style(rule) {
          expect(rule.value.declarations?.declarations).toEqual(expect.arrayContaining([expect.objectContaining({ property: "animation-timing-function", value: [{ type: "cubic-bezier", x1: 0, y1: -2, x2: 0, y2: 3 }] })]));
          inspected++;
        },
      },
    },
  });
  expect(result.code.toString()).toContain(corrected);
  expect(result.code.toString()).toContain("var(--color)");
  expect(inspected).toBe(2);
});

for (const hook of ["StyleSheet", "Rule", "Declaration"] as const) {
  it(`preserves a user's intentional identical folded invalid literal from ${hook}`, async () => {
    const root = fixture({ "entry.module.css": "@import './child.css';", "child.css": `.a{animation-timing-function:${calculated}}` });
    const invalid = { property: "animation-timing-function" as const, vendorPrefix: [], value: [{ type: "cubic-bezier" as const, x1: -1, y1: -2, x2: -1, y2: 3 }] };
    let visited = 0;
    const visitor: NonNullable<LightningCSSOptions["visitor"]> =
      hook === "StyleSheet"
        ? {
            StyleSheet(stylesheet) {
              const rule = stylesheet.rules.find((rule) => rule.type === "style");
              if (rule?.type === "style" && rule.value.declarations) {
                expect(rule.value.declarations.declarations?.[0]).toMatchObject({ value: [{ x1: 0, x2: 0 }] });
                rule.value.declarations.declarations = [invalid];
              }
              visited++;
              return { ...stylesheet, rules: stylesheet.rules.filter((rule) => rule.type !== "ignored") };
            },
          }
        : hook === "Rule"
          ? {
              Rule: {
                style(rule) {
                  expect(rule.value.declarations?.declarations[0]).toMatchObject({ value: [{ x1: 0, x2: 0 }] });
                  if (rule.value.declarations) rule.value.declarations.declarations = [invalid];
                  visited++;
                  return rule;
                },
              },
            }
          : {
              Declaration: {
                "animation-timing-function"(declaration) {
                  expect(declaration).toMatchObject({ value: [{ x1: 0, x2: 0 }] });
                  visited++;
                  return invalid;
                },
              },
            };
    expect((await compile(root, { visitor })).code.toString()).toContain("cubic-bezier(-1, -2, -1, 3)");
    expect(visited).toBe(1);
  });
}

it("repairs declarations after nested rules as well as nested media declarations", async () => {
  const root = fixture({
    "entry.module.css": "@import './child.css';",
    "child.css": `.a{animation:motion 1s ${calculated};@media(width>1px){transition:opacity 2s ${calculated}}animation-timing-function:${calculated}}`,
  });
  const output = (await compile(root)).code.toString();
  expect(output.match(/cubic-bezier\(0, -2, 0, 3\)/g)).toHaveLength(3);
  expect(output).not.toContain("calc(-1)");
  expect(output).not.toContain("cubic-bezier(-1");
});

for (const overwriteNested of [false, true]) {
  it(`preserves a user's returned parent rule subtree with ${overwriteNested ? "intentional invalid" : "repaired valid"} nested easing`, async () => {
    const root = fixture({
      "entry.module.css": "@import './child.css';",
      "child.css": `.a{color:red;& .child{animation-timing-function:${calculated}}}.sibling{animation-timing-function:${calculated}}`,
    });
    const result = await compile(root, {
      visitor: {
        Rule: {
          style(rule) {
            const child = rule.value.rules?.find((rule) => rule.type === "style");
            if (child?.type !== "style" || !child.value.declarations) return;
            expect(child.value.declarations.declarations?.[0]).toMatchObject({ value: [{ x1: 0, x2: 0 }] });
            if (overwriteNested) child.value.declarations.declarations = [{ property: "animation-timing-function", vendorPrefix: [], value: [{ type: "cubic-bezier", x1: -1, y1: -2, x2: -1, y2: 3 }] }];
            return rule;
          },
        },
      },
    });
    const output = result.code.toString();
    expect(output.match(/cubic-bezier\(0, -2, 0, 3\)/g)).toHaveLength(overwriteNested ? 1 : 2);
    expect(output.includes("cubic-bezier(-1, -2, -1, 3)")).toBe(overwriteNested);
  });
}

it("scopes authoritative visitor arrays and removals without leaking into following rules", async () => {
  const root = fixture({
    "entry.module.css": "@import './child.css';",
    "child.css": `.duplicate{color:red;& .child{animation-timing-function:${calculated}}}.remove{animation-timing-function:${calculated}}.following{animation-timing-function:${calculated}}`,
  });
  const result = await compile(root, {
    visitor: {
      Rule: {
        style(rule) {
          const selector = JSON.stringify(rule.value.selectors);
          if (selector.includes('"remove"')) return [];
          if (!selector.includes('"duplicate"')) return;
          const child = rule.value.rules?.find((rule) => rule.type === "style");
          if (child?.type === "style" && child.value.declarations) child.value.declarations.declarations = [{ property: "animation-timing-function", vendorPrefix: [], value: [{ type: "cubic-bezier", x1: -1, y1: -2, x2: -1, y2: 3 }] }];
          return [rule, structuredClone(rule)];
        },
      },
    },
  });
  const output = result.code.toString();
  expect(output).not.toContain("remove");
  expect(output).toContain("cubic-bezier(-1, -2, -1, 3)");
  expect(output).toContain(corrected);
  expect(output.match(/cubic-bezier\(0, -2, 0, 3\)/g)).toHaveLength(1);
});

it("does not validate ordinary imported CSS as a CSS Module", async () => {
  const root = fixture({ "entry.css": "@import './child.css';", "child.css": `body{composes:none;animation-timing-function:${calculated}}` });
  const filename = join(root, "entry.css");
  const baseline = await bundleAsync({ filename });
  expect(baseline.code.toString()).toContain("composes: none");
  const result = await bundleAsync({ filename, visitor: createEasingImportVisitor({}) });
  expect(result.code.toString()).toContain("composes: none");
  expect(result.code.toString()).toContain(corrected);
});
