import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";

// Official specimens and the Storybook shell show TeaCSS's editorial default:
// the primary role only marks (800–900 solids, 100 on them, 900 links), and
// surfaces, borders and text stay neutral, whatever palette primary selects.
const roots = ["stories/official", "packages-integrations/storybooks/src"];
const tinted = /(?<![\w-])(?:[a-z-]+:|\$color-|--color-)primary-(?:150|200|300|400|500|600|700|950)(?![\d])/g;

function sources() {
  const files = [];
  for (const root of roots) {
    for (const path of new Bun.Glob("**/*.{ts,tsx}").scanSync(root)) {
      if (path.includes(".test.") || path.includes(".generated") || path.includes("rules.generated/")) continue;
      files.push(`${root}/${path}`);
    }
  }
  return files.sort();
}

describe("Official color discipline", () => {
  it("scans the Official stories and the Storybook shell", () => {
    expect(sources().length > 100).toEqual(true);
  });

  it("keeps primary to marks: no tinted surfaces, borders or text", () => {
    const findings = [];
    for (const file of sources()) {
      readFileSync(file, "utf8")
        .split("\n")
        .forEach((line, index) => {
          for (const match of line.matchAll(tinted)) findings.push(`${file}:${index + 1} ${match[0]}`);
        });
    }
    expect(findings).toEqual([]);
  });

  it("rejects tinted primary steps in every token form", () => {
    const sample = "bg-color:primary-200 text-color:primary-950@hover $bg-pattern-primary-color:$color-primary-700 var(--color-primary-150)";
    expect([...sample.matchAll(tinted)].map((match) => match[0])).toEqual(["bg-color:primary-200", "text-color:primary-950", "$color-primary-700", "--color-primary-150"]);
    expect([..."bg-color:primary-900 text-color:primary-100 bg-color:primary-850@hover".matchAll(tinted)]).toEqual([]);
  });
});
