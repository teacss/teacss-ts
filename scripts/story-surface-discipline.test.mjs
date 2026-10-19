import { describe, expect, it } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import ts from "typescript";
import { colors } from "../packages-presets/preset-standard/src/themes/colors.ts";
import { COLOR_STEPS, ROLE_DEFAULTS } from "../packages-presets/preset-standard/src/themes/roles.ts";

const families = Object.keys(colors).filter((name) => !Object.hasOwn(ROLE_DEFAULTS, name));
const physical = new RegExp(`(?:^|:|\\$color-|--color-)(?:${families.join("|")})-(?:${COLOR_STEPS.join("|")})(?=[/@!\\]]|$)`);
const controls = new Set(["btn", "input", "select", "tab", "pagination", "toolbar", "compact"]);
const shortcut = /^(?:badge|status|table(?:-[a-z-]+)?|article(?:-hans|-hant)?|(?:label|prose|heading)-[1-9]x(?:-mono)?|material-[a-z]+|look-[a-z-]+)$/;

/** Inspect complete tokens in literals, arrays and static template fragments, never JSX prose. */
export function surfaceViolations(source, file = "sample.tsx", report = false) {
  const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const findings = [];
  const visit = (node) => {
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node) || ts.isTemplateHead(node) || ts.isTemplateMiddle(node) || ts.isTemplateTail(node)) {
      const parent = node.parent;
      const name = parent?.name?.text;
      let explicit = ts.isPropertyAssignment(parent) && (name === "className" || name === "sampleClassName");
      for (let ancestor = parent; ancestor; ancestor = ancestor.parent) {
        if (ts.isJsxAttribute(ancestor)) {
          if (!["className", "sampleClassName"].includes(ancestor.name.text)) return;
          explicit = true;
          break;
        }
        if (ts.isJsxElement(ancestor) || ts.isJsxSelfClosingElement(ancestor)) return;
      }
      const tokens = node.text.trim().split(/\s+/).filter(Boolean);
      const classLike = tokens.length && tokens.every((token) => token.includes(":") || controls.has(token.split("@")[0]) || shortcut.test(token.split("@")[0]));
      if (explicit || classLike)
        for (const token of tokens) {
          const base = token.split("@")[0];
          if (physical.test(token) || (report && (/primary-\d{3}(?=[/@!]|$)/.test(token) || controls.has(base) || /@(?:dark|light)(?:@|$)/.test(token)))) {
            const line = tree.getLineAndCharacterOfPosition(node.getStart(tree)).line + 1;
            findings.push(`${file}:${line} ${token}`);
          }
        }
    }
    ts.forEachChild(node, visit);
  };
  visit(tree);
  return findings;
}

function sources(root) {
  if (!existsSync(root)) return [];
  return [...new Bun.Glob("**/*.{ts,tsx}").scanSync(root)]
    .filter((file) => !file.includes(".test."))
    .sort()
    .map((file) => `${root}/${file}`);
}

describe("data surface discipline", () => {
  it("rejects physical color tokens on density, report and their shared data", () => {
    const files = [...sources("stories/concepts/density"), ...sources("stories/concepts/report"), ...sources("stories/concepts/data")];
    expect(files.length).toBeGreaterThan(0);
    expect(files.flatMap((file) => surfaceViolations(readFileSync(file, "utf8"), file, file.includes("/report/")))).toEqual([]);
  });

  it("checks arrays, interpolation fragments and conditional complete tokens once each", () => {
    const source = `const colors = ["bg-color:indigo-900", "fill-color:teal-300/50@hover"]; const cls = \`table \${colors[0]} text-color:primary-900@dark\`; <p className="btn input select tab pagination toolbar compact bg-color:neutral-150@light" />;`;
    const findings = surfaceViolations(source, "sample.tsx", true).map((finding) => finding.slice(finding.indexOf(" ") + 1));
    expect(findings).toEqual(["bg-color:indigo-900", "fill-color:teal-300/50@hover", "text-color:primary-900@dark", "btn", "input", "select", "tab", "pagination", "toolbar", "compact", "bg-color:neutral-150@light"]);
    expect(surfaceViolations('<p className="indigo-900" />')).toHaveLength(1);
  });

  it("allows meanings, roles, compound shortcut names and prose discussing syntax", () => {
    expect(surfaceViolations('const cls = ["bg-color:office-900 text-color:neutral-950", "bg-color:occupancy-300", "text-color:up-900"]; <p className="table tab-list btn-group" />;', "sample.tsx", true)).toEqual([]);
    expect(surfaceViolations('const prose = "Charts use bg-color:indigo-900 in the dictionary."; <p>btn primary-900 indigo-900 sky skyline</p>; <p aria-label="btn" />; <code>{"btn"}</code>; <code>{"bg-color:indigo-900"}</code>;', "sample.tsx", true)).toEqual([]);
  });
});
