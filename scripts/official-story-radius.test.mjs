import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";

// Official samples and the Storybook shell show the shapes a product gets
// (teacss-rs notes/specs/v24.1-official-radius-rules.md §5): controls 4px, small parts 3px,
// surfaces 8px, pills 9999px, circles 50%. 12px and 16px frames, theme-variable
// spellings and arbitrary radii are rejected. Site and Standard demo chrome is
// site appearance, not a component shape, and is excluded.
const roots = ["stories/official", "packages-integrations/storybooks/src"];
const excludedDirectories = ["packages-integrations/storybooks/src/site/", "packages-integrations/storybooks/src/standard/"];
const allowedValues = new Set(["0", "1x", "2x", "3x", "4x", "50%", "9999px", "inherit"]);
const radiusToken = /(?<![\w-])rd(?:-[a-z]{1,2})?:(\[[^\]\s]+\]|[^\s"'`}@)<]+)/gu;

function sources() {
  const files = [];
  for (const root of roots) {
    for (const path of new Bun.Glob("**/*.tsx").scanSync(root)) {
      const file = `${root}/${path}`;
      if (path.includes(".test.") || path.includes(".generated") || excludedDirectories.some((directory) => file.startsWith(directory))) continue;
      files.push(file);
    }
  }
  return files.sort();
}

export function radiusViolations(text, file = "sample") {
  const findings = [];
  text.split("\n").forEach((line, index) => {
    for (const match of line.matchAll(radiusToken)) {
      const value = match[1] ?? "";
      // 3x is the tab-list's concentric radius; it appears only beside tab-list.
      const concentricFooter = file === "packages-integrations/storybooks/src/Specimen.tsx" && match[0] === "rd-n:[max(0px,calc(var(--radius-4x)-1px))]";
      const allowed = concentricFooter || (allowedValues.has(value) && (value !== "3x" || line.includes("tab-list")));
      if (!allowed) findings.push(`${file}:${index + 1} ${match[0]}`);
    }
  });
  return findings;
}

describe("Official story radius discipline", () => {
  it("scans the Official stories and the Storybook shell", () => {
    expect(sources().length > 70).toEqual(true);
  });

  it("uses only the Official radius classes", () => {
    expect(sources().flatMap((file) => radiusViolations(readFileSync(file, "utf8"), file))).toEqual([]);
  });

  it("permits only the border-adjusted Specimen footer and keeps arbitrary radii rejected elsewhere", () => {
    const footer = "rd-n:[max(0px,calc(var(--radius-4x)-1px))]";
    const file = "packages-integrations/storybooks/src/Specimen.tsx";
    expect(radiusViolations(footer, file)).toEqual([]);
    expect(radiusViolations(footer)).toEqual([`sample:1 ${footer}`]);
    for (const wrong of [footer.replace("4x", "5x"), footer.replace("1px", "2px"), footer.replace("rd-n", "rd"), "rd:[10px]"]) {
      expect(radiusViolations(wrong, file)).toEqual([`${file}:1 ${wrong}`]);
    }
  });

  it("rejects 12px and 16px frames, theme-variable spellings, 100% circles and arbitrary radii", () => {
    const sample = "rd:4x rd:2x rd:1x rd:0 rd:50% rd:9999px rd-s:2x rd:6x rd:5x rd:$radius-4x rd:100% rd:[10px] rd:3x";
    expect(radiusViolations(sample)).toEqual(["sample:1 rd:6x", "sample:1 rd:5x", "sample:1 rd:$radius-4x", "sample:1 rd:100%", "sample:1 rd:[10px]", "sample:1 rd:3x"]);
    expect(radiusViolations('className="tab-list rd:3x"')).toEqual([]);
  });
});
